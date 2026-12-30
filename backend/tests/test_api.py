from datetime import datetime, timedelta, timezone

import pytest
from sqlalchemy import func, select

from app.database.seed import seed
from app.models.entities import Line, Simulation, Stop, User


def test_seed_is_idempotent(database):
    with database.begin() as db:
        before = {table.name: db.scalar(select(func.count()).select_from(table)) for table in Line.metadata.sorted_tables}
        seed(db)
        after = {table.name: db.scalar(select(func.count()).select_from(table)) for table in Line.metadata.sorted_tables}
        assert before == after


def test_session_logout_and_private_profile(client, headers):
    response = client.get('/api/users/me', headers=headers['sara'])
    assert response.status_code == 200
    assert response.json()['role'] == 'STUDENT'
    assert response.json()['line_id'] == 1
    assert 'password_hash' not in response.json()
    assert response.headers['cache-control'] == 'no-store'
    assert client.post('/api/auth/logout', headers=headers['sara']).status_code == 204
    assert client.get('/api/users/me', headers=headers['sara']).status_code == 401


@pytest.mark.parametrize('endpoint', ['/dashboard', '/buses'])
def test_admin_reads_are_protected(client, headers, endpoint):
    assert client.get('/api' + endpoint).status_code == 401
    assert client.get('/api' + endpoint, headers=headers['sara']).status_code == 403
    assert client.get('/api' + endpoint, headers=headers['admin']).status_code == 200


@pytest.mark.parametrize('endpoint,body', [('/lines', {'code': 'X1', 'name': 'Nouvelle ligne'}), ('/stops', {'name': 'Arrêt test', 'line_id': 1, 'position': 1, 'latitude': 33, 'longitude': -7}), ('/buses', {'code': 'B99', 'plate': 'DEMO-99', 'capacity': 40}), ('/schedules', {'line_id': 1, 'bus_id': 1, 'departure': '10:00', 'arrival': '10:35', 'days': [0]}), ('/announcements', {'title': 'Une annonce', 'message': 'Message transport test.'}), ('/simulation/start', {'line_id': 1, 'bus_id': 1})])
def test_student_cannot_mutate_admin_resources(client, headers, endpoint, body):
    assert client.post('/api' + endpoint, headers=headers['sara'], json=body).status_code == 403


def test_password_recovery_is_explicitly_simulated(client):
    response = client.post('/api/auth/forgot-password', json={'email': 'personne@example.com'})
    assert response.status_code == 200
    assert response.json()['simulated'] is True


def test_line_crud_uniqueness_and_student_visibility(client, headers):
    body = {'code': 'L99', 'name': 'Nouvelle ligne', 'status': 'DRAFT'}
    response = client.post('/api/lines', headers=headers['admin'], json=body)
    assert response.status_code == 201
    row = response.json()
    assert row['stop_count'] == 0
    assert client.post('/api/lines', headers=headers['admin'], json=body).status_code == 409
    assert client.get(f"/api/lines/{row['id']}", headers=headers['sara']).status_code == 404
    body['status'] = 'ACTIVE'
    assert client.put(f"/api/lines/{row['id']}", headers=headers['admin'], json=body).status_code == 200
    assert client.get(f"/api/lines/{row['id']}", headers=headers['sara']).status_code == 404


def test_favorites_are_per_user_and_idempotent(client, headers):
    assert client.put('/api/lines/3/favorite', headers=headers['sara']).status_code == 404
    assert client.put('/api/lines/1/favorite', headers=headers['sara']).status_code == 204
    assert client.put('/api/lines/1/favorite', headers=headers['sara']).status_code == 204
    sara = client.get('/api/lines?favorite=true', headers=headers['sara']).json()
    other = client.get('/api/lines?favorite=true', headers=headers['yassine']).json()
    assert [row['id'] for row in sara] == [1]
    assert 1 not in [row['id'] for row in other]
    assert client.delete('/api/lines/1/favorite', headers=headers['sara']).status_code == 204


def test_stop_insert_move_delete_keeps_contiguous_order(client, headers):
    body = {'name': 'Nouvel arrêt', 'line_id': 1, 'position': 2, 'latitude': 33.5, 'longitude': -7.5}
    response = client.post('/api/stops', headers=headers['admin'], json=body)
    assert response.status_code == 201, response.text
    row_id = response.json()['id']
    rows = client.get('/api/stops?line_id=1', headers=headers['admin']).json()
    assert [row['position'] for row in rows] == list(range(1, 8))
    body.update(line_id=2, position=1)
    assert client.put(f'/api/stops/{row_id}', headers=headers['admin'], json=body).status_code == 200
    assert client.get(f'/api/stops/{row_id}', headers=headers['sara']).status_code == 404
    assert client.get(f'/api/stops/{row_id}', headers=headers['yassine']).json()['line_id'] == 2
    assert client.delete(f'/api/stops/{row_id}?confirmed=true', headers=headers['admin']).status_code == 204
    for line_id, count in [(1, 6), (2, 5)]:
        rows = client.get(f'/api/stops?line_id={line_id}', headers=headers['admin']).json()
        assert [row['position'] for row in rows] == list(range(1, count + 1))


@pytest.mark.parametrize('changes,status', [({'position': 99}, 422), ({'latitude': 91}, 422), ({'line_id': 999}, 404)])
def test_stop_validation(client, headers, changes, status):
    body = {'name': 'Arrêt test', 'line_id': 1, 'position': 1, 'latitude': 33.5, 'longitude': -7.5, **changes}
    assert client.post('/api/stops', headers=headers['admin'], json=body).status_code == status


@pytest.mark.parametrize('changes,status', [({'departure': '09:30', 'arrival': '10:00'}, 409), ({'arrival': '09:00'}, 422), ({'days': []}, 422), ({'days': [0, 0]}, 422), ({'days': [7]}, 422), ({'bus_id': 2}, 409), ({'departure': '25:00'}, 422), ({'departure': '10:00:00.123'}, 422)])
def test_schedule_validation(client, headers, changes, status):
    body = {'line_id': 1, 'bus_id': 1, 'departure': '10:00', 'arrival': '10:35', 'days': [0], **changes}
    assert client.post('/api/schedules', headers=headers['admin'], json=body).status_code == status


def test_schedule_crud_day_direction_and_maintenance_guard(client, headers):
    body = {'line_id': 1, 'bus_id': 1, 'departure': '10:00', 'arrival': '10:35', 'days': [5], 'direction': 'RETURN'}
    response = client.post('/api/schedules', headers=headers['admin'], json=body)
    assert response.status_code == 201
    row_id = response.json()['id']
    rows = client.get('/api/schedules?line_id=1&day=5&direction=RETURN', headers=headers['sara']).json()
    assert [row['id'] for row in rows] == [row_id]
    assert client.get(f'/api/schedules/{row_id}', headers=headers['sara']).status_code == 200
    bus = client.get('/api/buses/1', headers=headers['admin']).json()
    bus_body = {key: bus[key] for key in ['code', 'plate', 'capacity']}
    assert client.put('/api/buses/1', headers=headers['admin'], json={**bus_body, 'status': 'MAINTENANCE'}).status_code == 409
    assert client.delete(f'/api/schedules/{row_id}?confirmed=true', headers=headers['admin']).status_code == 204


def test_complaint_ownership_response_notification_and_resolution(client, headers):
    body = {'line_id': 1, 'category': 'Retard au départ', 'incident_date': '2026-01-01', 'subject': 'Départ retardé', 'description': 'Le bus est arrivé quinze minutes après son départ annoncé.'}
    response = client.post('/api/complaints', headers=headers['sara'], json=body)
    assert response.status_code == 201
    row_id = response.json()['id']
    assert client.get(f'/api/complaints/{row_id}', headers=headers['yassine']).status_code == 404
    assert all(row['id'] != row_id for row in client.get('/api/complaints', headers=headers['yassine']).json())
    answer = {'status': 'RESOLVED', 'response': 'Nous avons corrigé cet horaire. Merci pour votre signalement.'}
    assert client.put(f'/api/complaints/{row_id}', headers=headers['admin'], json=answer).status_code == 200
    assert client.put(f'/api/complaints/{row_id}', headers=headers['admin'], json=answer).status_code == 409
    notifications = client.get('/api/notifications', headers=headers['sara']).json()
    notification = next(item for item in notifications if item['complaint_id'] == row_id)
    assert client.patch(f"/api/notifications/{notification['id']}", headers=headers['yassine'], json={'read': True}).status_code == 404
    assert client.patch(f"/api/notifications/{notification['id']}", headers=headers['sara'], json={'read': True}).json()['read'] is True


def test_complaint_invalid_date_and_empty_resolution(client, headers):
    body = {'line_id': 1, 'category': 'Autre', 'incident_date': '2099-01-01', 'subject': 'Test date', 'description': 'Un incident fictif sur le trajet.'}
    assert client.post('/api/complaints', headers=headers['sara'], json=body).status_code == 422
    assert client.put('/api/complaints/1', headers=headers['admin'], json={'status': 'RESOLVED', 'response': ''}).status_code == 422


def test_announcement_draft_audience_retarget_and_unpublish(client, headers):
    body = {'title': 'Modification transport test', 'message': 'Ce message est une information de démonstration.', 'line_id': 1, 'status': 'DRAFT'}
    response = client.post('/api/announcements', headers=headers['admin'], json=body)
    assert response.status_code == 201
    row_id = response.json()['id']
    path = f'/api/announcements/{row_id}'
    assert client.get(path, headers=headers['sara']).status_code == 404
    body['status'] = 'PUBLISHED'
    assert client.put(path, headers=headers['admin'], json=body).status_code == 200
    assert client.get(path, headers=headers['sara']).status_code == 200
    assert client.get(path, headers=headers['yassine']).status_code == 404
    body['line_id'] = 2
    assert client.put(path, headers=headers['admin'], json=body).status_code == 200
    assert client.get(path, headers=headers['yassine']).status_code == 200
    body['status'] = 'DRAFT'
    client.put(path, headers=headers['admin'], json=body)
    assert not any(item['announcement_id'] == row_id for item in client.get('/api/notifications', headers=headers['sara']).json())


def test_delete_line_dependencies_and_dashboard(client, headers):
    assert client.delete('/api/lines/1', headers=headers['admin']).status_code == 409
    assert client.delete('/api/lines/1?confirmed=true', headers=headers['admin']).status_code == 204
    dashboard = client.get('/api/dashboard', headers=headers['admin']).json()
    assert dashboard['active_lines'] == 2
    assert dashboard['stops'] == 9
    assert dashboard['schedules'] == 2
    assert client.get('/api/buses/1', headers=headers['admin']).json()['line_id'] is None
    assert client.get('/api/complaints/1', headers=headers['sara']).json()['line_id'] is None


def test_other_line_does_not_expose_targeted_notifications(client, headers):
    assert client.put('/api/lines/3/favorite', headers=headers['sara']).status_code == 404
    body = {'title': 'Annonce ciblée L03', 'message': 'Message réservé à cette ligne.', 'line_id': 3, 'status': 'PUBLISHED'}
    row_id = client.post('/api/announcements', headers=headers['admin'], json=body).json()['id']
    assert client.get(f'/api/announcements/{row_id}', headers=headers['sara']).status_code == 404
    assert not any(item['announcement_id'] == row_id for item in client.get('/api/notifications', headers=headers['sara']).json())


def test_shared_simulation_and_route_edit_guard(client, headers):
    response = client.post('/api/simulation/start', headers=headers['admin'], json={'line_id': 1, 'bus_id': 1, 'duration_seconds': 120})
    assert response.status_code == 200
    row_id = response.json()['id']
    student = client.get('/api/simulation?line_id=1', headers=headers['sara']).json()
    assert student['id'] == row_id and student['active'] and student['simulated']
    assert client.post('/api/simulation/start', headers=headers['admin'], json={'line_id': 1, 'bus_id': 1}).status_code == 409
    stop = client.get('/api/stops/1', headers=headers['admin']).json()
    body = {key: stop[key] for key in ['name', 'line_id', 'position', 'latitude', 'longitude']}
    assert client.put('/api/stops/1', headers=headers['admin'], json=body).status_code == 409
    assert client.post(f'/api/simulation/{row_id}/stop', headers=headers['admin']).json()['active'] is False
    assert client.put('/api/stops/1', headers=headers['admin'], json=body).status_code == 200


def test_finished_simulation_does_not_block_bus_maintenance(client, headers, database):
    # Bus libre, ligne sans horaire, deux arrêts : aucune autre dépendance.
    with database.begin() as db:
        line = Line(code='L98', name='Trajet court', status='ACTIVE')
        db.add(line); db.flush()
        line_id = line.id
        from app.models.entities import Bus
        bus = db.get(Bus, 4); bus.line_id = line_id
        db.add_all([Stop(line_id=line_id, name='Départ', position=1, latitude=33, longitude=-7), Stop(line_id=line_id, name='Campus', position=2, latitude=34, longitude=-6)])
        db.add(Simulation(line_id=line_id, bus_id=4, active=True, duration_seconds=30, started_at=datetime.now(timezone.utc) - timedelta(minutes=5)))
    simulation = client.get(f'/api/simulation?line_id={line_id}', headers=headers['admin']).json()
    assert simulation['finished'] and not simulation['active'] and simulation['progress'] == 1
    assert client.put('/api/buses/4', headers=headers['admin'], json={'code': 'MB-04', 'plate': 'DEMO-004', 'capacity': 48, 'status': 'MAINTENANCE'}).status_code == 200

def test_seed_migrates_known_demo_students_without_changing_ids(database):
    with database.begin() as db:
        students = list(db.scalars(select(User).where(User.role == 'STUDENT')))
        before = {student.student_number: (student.id, student.line_id) for student in students}
        for student in students:
            student.email = student.email.replace('@mundiapolis.ma', '@etudiant.demo.ma')
        db.flush()
        seed(db)
        actual = list(db.scalars(select(User).where(User.role == 'STUDENT')))
        assert {student.student_number: (student.id, student.line_id) for student in actual} == before
        assert all(student.email.endswith('@mundiapolis.ma') for student in actual)
        assert db.scalar(select(func.count()).select_from(User).where(User.role == 'STUDENT')) == len(students)
