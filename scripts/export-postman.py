"""Exporte OpenAPI et une collection Postman, sans données d'environnement."""
from pathlib import Path
import json
import sys

root = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(root / 'backend'))
from app.main import app

schema = app.openapi()
examples = {
    'Login': {'email': 'admin@transport.demo.ma', 'password': 'Campus2026!'},
    'ForgotPassword': {'email': 'sara.bennani@etudiant.demo.ma'},
    'LineIn': {'code': 'L99', 'name': 'Ligne test', 'terminus': 'Campus Mundiapolis', 'status': 'ACTIVE'},
    'StopIn': {'name': 'Arrêt test', 'line_id': 1, 'position': 1, 'latitude': 33.57, 'longitude': -7.58},
    'BusIn': {'code': 'MB-99', 'plate': 'DEMO-099', 'capacity': 48, 'status': 'AVAILABLE'},
    'ScheduleIn': {'line_id': 1, 'bus_id': 1, 'departure': '10:00', 'arrival': '10:35', 'days': [0, 1], 'direction': 'OUTBOUND'},
    'ComplaintIn': {'line_id': 1, 'category': 'Retard au départ', 'incident_date': '2026-11-12', 'subject': 'Retard du bus', 'description': 'Le départ a eu quinze minutes de retard.'},
    'ComplaintUpdate': {'status': 'IN_PROGRESS', 'response': 'Le service vérifie ce départ et reviendra vers vous.'},
    'AnnouncementIn': {'title': 'Information transport', 'message': 'Message de démonstration pour le réseau.', 'status': 'DRAFT', 'level': 'INFO'},
    'SimulationIn': {'line_id': 1, 'bus_id': 1, 'duration_seconds': 120},
    'ReadUpdate': {'read': True},
}
folders = {}
for path, methods in schema['paths'].items():
    for method, operation in methods.items():
        tag = operation.get('tags', ['other'])[0]
        query = []
        variables = []
        for param in operation.get('parameters', []):
            key = param['name']
            if param['in'] == 'path':
                variables.append({'key': key, 'value': '1'})
            elif param['in'] == 'query':
                value = param.get('schema', {}).get('default')
                query.append({'key': key, 'value': str(value if value is not None else 1).lower(), 'disabled': not param.get('required', False)})
        route = path
        for variable in variables:
            route = route.replace('{' + variable['key'] + '}', ':' + variable['key'])
        request = {'method': method.upper(), 'header': [], 'url': {'raw': '{{baseUrl}}' + route, 'host': ['{{baseUrl}}'], 'path': route.strip('/').split('/'), 'query': query, 'variable': variables}}
        if path.startswith('/auth') or path.startswith('/api/auth/login') or path.endswith('/forgot-password') or path == '/health':
            request['auth'] = {'type': 'noauth'}
        body = operation.get('requestBody', {}).get('content', {}).get('application/json', {}).get('schema', {})
        if '$ref' in body:
            model = body['$ref'].split('/')[-1]
            request['header'].append({'key': 'Content-Type', 'value': 'application/json'})
            request['body'] = {'mode': 'raw', 'raw': json.dumps(examples.get(model, {}), ensure_ascii=False, indent=2), 'options': {'raw': {'language': 'json'}}}
        item = {'name': operation.get('summary', method.upper() + ' ' + path), 'request': request}
        if path.endswith('/auth/login'):
            item['event'] = [{'listen': 'test', 'script': {'type': 'text/javascript', 'exec': ["if (pm.response.code === 200) pm.collectionVariables.set('token', pm.response.json().access_token);"]}}]
        folders.setdefault(tag, []).append(item)
collection = {'info': {'name': 'MUNDIABUS', 'description': 'API locale de démonstration. Adapter les identifiants de ressources. Activer confirmed=true pour une suppression.', 'schema': 'https://schema.getpostman.com/json/collection/v2.1.0/collection.json'}, 'auth': {'type': 'bearer', 'bearer': [{'key': 'token', 'value': '{{token}}', 'type': 'string'}]}, 'variable': [{'key': 'baseUrl', 'value': 'http://localhost:8000'}, {'key': 'token', 'value': ''}], 'item': [{'name': name, 'item': items} for name, items in folders.items()]}
(root / 'docs/OpenAPI.json').write_text(json.dumps(schema, ensure_ascii=False, indent=2), encoding='utf-8')
(root / 'docs/MUNDIABUS.postman_collection.json').write_text(json.dumps(collection, ensure_ascii=False, indent=2), encoding='utf-8')
print('OpenAPI et collection Postman exportés.')
