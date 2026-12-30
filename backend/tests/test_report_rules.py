"""Compléments ciblés de validation du rapport de conception (RG01-RG20)."""

def test_rg02_malformed_email_rejected(client):
    response = client.post('/api/auth/login', json={'email': 'incorrect', 'password': 'example'})
    assert response.status_code == 422


def test_rg05_rg08_rg09_bus_constraints(client, headers):
    h = headers['admin']
    bus = {'code': 'RGAUDIT', 'plate': 'DEMO-RGAUDIT', 'capacity': 40, 'status': 'AVAILABLE'}
    assert client.post('/api/buses', headers=h, json={**bus, 'capacity': 0}).status_code == 422
    assert client.post('/api/buses', headers=h, json={**bus, 'capacity': -1}).status_code == 422
    assert client.post('/api/buses', headers=h, json={**bus, 'status': 'MAINTENANCE', 'line_id': 1}).status_code == 422
    assert client.post('/api/buses', headers=h, json=bus).status_code == 201
    assert client.post('/api/buses', headers=h, json={**bus, 'plate': 'DEMO-RGAUDIT2'}).status_code == 409


def test_rg11_rg12_rg13_rg14_complaint_length_status_and_roles(client, headers):
    h = headers['sara']
    data = {'line_id': 1, 'category': 'Autre', 'incident_date': '2026-01-01',
            'subject': 'Contrôle rapport', 'description': 'x' * 1000}
    assert client.post('/api/complaints', headers=h, json={**data, 'description': 'x' * 1001}).status_code == 422
    result = client.post('/api/complaints', headers=h, json=data)
    assert result.status_code == 201
    complaint = result.json()
    assert complaint['reference'].startswith('REC-') and complaint['status'] == 'NEW'
    url = f"/api/complaints/{complaint['id']}"
    assert client.put(url, headers=h, json={'status': 'IN_PROGRESS', 'response': 'Réponse interdite.'}).status_code == 403
    assert client.get(url, headers=headers['yassine']).status_code == 404
    reply = {'status': 'IN_PROGRESS', 'response': 'Nous traitons le signalement.'}
    assert client.put(url, headers=headers['admin'], json=reply).status_code == 200
    visible = client.get(url, headers=h).json()
    assert visible['status'] == 'IN_PROGRESS' and visible['response'] == reply['response']
    reply = {'status': 'RESOLVED', 'response': 'Signalement traité.'}
    assert client.put(url, headers=headers['admin'], json=reply).status_code == 200
    assert client.get(url, headers=h).json()['status'] == 'RESOLVED'


def test_rg15_global_announcement_draft_and_publication(client, headers):
    data = {'title': 'Annonce réseau', 'message': 'Information de démonstration pour tous les étudiants.',
            'line_id': None, 'status': 'DRAFT'}
    result = client.post('/api/announcements', headers=headers['admin'], json=data)
    assert result.status_code == 201
    url = f"/api/announcements/{result.json()['id']}"
    for student in ('sara', 'yassine'):
        assert client.get(url, headers=headers[student]).status_code == 404
    assert client.put(url, headers=headers['admin'], json={**data, 'status': 'PUBLISHED'}).status_code == 200
    for student in ('sara', 'yassine'):
        assert client.get(url, headers=headers[student]).status_code == 200
