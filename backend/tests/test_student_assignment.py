def test_account_assignment_and_isolation(client, headers):
    admin, sara, yassine = (headers[name] for name in ('admin','sara','yassine'))
    assert [r['id'] for r in client.get('/api/lines', headers=sara).json()] == [1]
    assert [r['id'] for r in client.get('/api/lines', headers=yassine).json()] == [2]
    assert {r['line_id'] for r in client.get('/api/stops', headers=sara).json()} == {1}
    assert {r['line_id'] for r in client.get('/api/schedules', headers=yassine).json()} == {2}
    for path in ('/lines/2','/stops?line_id=2','/schedules?line_id=2','/simulation?line_id=2'):
        assert client.get('/api'+path, headers=sara).status_code == 404
    assert client.get('/api/students', headers=sara).status_code == 403
    data = dict(full_name='Étudiant Test',email='etudiant.test@etudiant.demo.ma',student_number='TEST-100',program='Génie informatique',line_id=3,password='TestDemo2026!')
    assert client.post('/api/students', headers=sara, json=data).status_code == 403
    result = client.post('/api/students',headers=admin,json=data)
    assert result.status_code == 201, result.text
    row=result.json()
    assert 'password' not in row and 'password_hash' not in row
    login=client.post('/api/auth/login',json={'email':data['email'],'password':data['password']})
    assert login.status_code == 200
    token={'Authorization':'Bearer '+login.json()['access_token']}
    assert [r['id'] for r in client.get('/api/lines',headers=token).json()] == [3]
    data.pop('password'); data['line_id']=2
    assert client.put('/api/students/'+str(row['id']),headers=token,json=data).status_code == 403
    assert client.put('/api/students/'+str(row['id']),headers=admin,json=data).status_code == 200
    assert client.get('/api/users/me',headers=token).json()['line_id']==2
    assert [r['id'] for r in client.get('/api/lines',headers=token).json()] == [2]
    assert client.get('/api/lines/3',headers=token).status_code == 404
    assert any(n['title']=='Votre trajet a changé' for n in client.get('/api/notifications',headers=token).json())
    complaint={'line_id':3,'category':'Autre','incident_date':'2026-01-01','subject':'Trajet test','description':'Description de la reclamation'}
    assert client.post('/api/complaints',headers=token,json=complaint).status_code == 404

def test_occupancy_admin_and_student(client,headers):
    bus=client.get('/api/buses/1',headers=headers['admin']).json()
    body={key:bus[key] for key in ('code','plate','capacity','status','line_id')}
    assert client.put('/api/buses/1',headers=headers['admin'],json={**body,'passengers':49}).status_code==422
    assert client.put('/api/buses/1',headers=headers['sara'],json={**body,'passengers':1}).status_code==403
    assert client.put('/api/buses/1',headers=headers['admin'],json={**body,'passengers':48}).status_code==200
    own=client.get('/api/lines/1',headers=headers['sara']).json()['buses'][0]
    assert own['passengers']==own['capacity']==48
    assert client.get('/api/lines/1',headers=headers['yassine']).status_code==404
