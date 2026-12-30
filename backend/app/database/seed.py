"""Données fictives idempotentes pour la démonstration universitaire."""
from datetime import date, time

from sqlalchemy import select

from app.core.security import hasher
from app.database.session import SessionLocal
from app.models.entities import Announcement, Bus, Complaint, Favorite, Line, Notification, Schedule, Stop, User
from app.schemas.contracts import AnnouncementIn
from app.services.community import save_announcement

DEMO_PASSWORD = 'Campus2026!'


def seed(db):
    lines = []
    definitions = [
        ('L01', 'Les Orangers', ['Les Orangers', 'Place Al Amal', 'Résidence Alia', 'Jardin Nour', 'Parc des Sciences', 'Campus Mundiapolis']),
        ('L02', 'Jardin Atlas', ['Jardin Atlas', 'Place des Arts', 'Résidence Palmier', 'Technoparc', 'Campus Mundiapolis']),
        ('L03', 'Cité Horizon', ['Cité Horizon', 'Place des Écoles', 'Les Jasmins', 'Campus Mundiapolis']),
    ]
    for code, name, stops in definitions:
        line = db.scalar(select(Line).where(Line.code == code))
        if line is None:
            line = Line(code=code, name=name, terminus='Campus Mundiapolis', status='ACTIVE')
            db.add(line)
            db.flush()
            for index, name in enumerate(stops):
                db.add(Stop(name=name, line_id=line.id, position=index + 1, latitude=33.5731 + index * .002, longitude=-7.5898 + index * .003))
        lines.append(line)
    buses = []
    for index in range(5):
        code = f'MB-{index + 1:02}'
        bus = db.scalar(select(Bus).where(Bus.code == code))
        if bus is None:
            bus = Bus(code=code, plate=f'DEMO-{index + 1:03}', capacity=48 if index < 4 else 32, passengers=[48, 19, 31, 0, 0][index], status='AVAILABLE' if index < 4 else 'MAINTENANCE', line_id=lines[index].id if index < 3 else None)
            db.add(bus)
            db.flush()
        buses.append(bus)
    departures = [(0, '07:40', '08:15', 'OUTBOUND'), (1, '07:30', '08:10', 'OUTBOUND'), (2, '07:45', '08:20', 'OUTBOUND'), (0, '09:00', '09:35', 'OUTBOUND'), (0, '11:00', '11:35', 'OUTBOUND'), (0, '13:30', '14:05', 'OUTBOUND'), (0, '16:30', '17:05', 'OUTBOUND'), (0, '17:30', '18:05', 'RETURN')]
    for index, departure, arrival, direction in departures:
        exists = db.scalar(select(Schedule.id).where(Schedule.line_id == lines[index].id, Schedule.departure == time.fromisoformat(departure), Schedule.direction == direction))
        if exists is None:
            db.add(Schedule(line_id=lines[index].id, bus_id=buses[index].id, departure=time.fromisoformat(departure), arrival=time.fromisoformat(arrival), days=[0, 1, 2, 3, 4], direction=direction))
    accounts = [('sara.bennani@mundiapolis.ma', 'Sara Bennani', 'STUDENT', 'MB-2026-0142', lines[0].id), ('yassine.amrani@mundiapolis.ma', 'Yassine Amrani', 'STUDENT', 'MB-2026-0143', lines[1].id), ('admin@transport.demo.ma', 'Service transport', 'ADMIN', None, None)]
    users = []
    for email, name, role, number, line_id in accounts:
        user = db.scalar(select(User).where(User.email == email))
        # Update only the two known demo records from the previous domain.
        # The student number and role distinguish them from unrelated users.
        if user is None and role == 'STUDENT':
            legacy_email = email.replace('@mundiapolis.ma', '@etudiant.demo.ma')
            user = db.scalar(select(User).where(
                User.email == legacy_email, User.student_number == number, User.role == 'STUDENT'
            ))
            if user is not None:
                user.email = email
                db.flush()
        if user is None:
            user = User(email=email, full_name=name, role=role, student_number=number, line_id=line_id, password_hash=hasher.hash(DEMO_PASSWORD))
            db.add(user)
            db.flush()
        users.append(user)
    for line in lines[:1]:
        if db.get(Favorite, (users[0].id, line.id)) is None:
            db.add(Favorite(user_id=users[0].id, line_id=line.id))
    db.flush()
    dossiers = [('REC-024', 0, 0, 'Retard au départ', 'NEW', None), ('REC-019', 0, 1, 'Information sur un arrêt', 'RESOLVED', "Bonjour Sara, l'arrêt Jardin Atlas est bien desservi par la L02. Merci pour votre message."), ('REC-023', 1, 1, 'Retard au départ', 'IN_PROGRESS', 'Nous vérifions les horaires de ce départ.')]
    for reference, student, line, category, status, response in dossiers:
        if db.scalar(select(Complaint.id).where(Complaint.reference == reference)) is None:
            complaint = Complaint(reference=reference, user_id=users[student].id, line_id=lines[line].id, category=category, incident_date=date(2026, 11, 12), subject=category, description='Le bus est arrivé avec environ 15 minutes de retard à mon arrêt.', status=status, response=response)
            db.add(complaint)
            db.flush()
            if response:
                db.add(Notification(user_id=users[student].id, title='Votre réclamation a une réponse', message=response, complaint_id=complaint.id))
    messages = [AnnouncementIn(title='Départ avancé vendredi', line_id=lines[1].id, level='IMPORTANT', message='Vendredi 20 novembre, le départ de la L02 est avancé à 07:20 au lieu de 07:30. Annonce fictive de démonstration.', status='PUBLISHED'), AnnouncementIn(title='Bienvenue à bord', message='Découvrez les lignes de démonstration du réseau MUNDIABUS.', status='PUBLISHED'), AnnouncementIn(title='Horaires des examens', message='Les horaires de démonstration des examens seront communiqués prochainement.', status='DRAFT')]
    for item in messages:
        if db.scalar(select(Announcement.id).where(Announcement.title == item.title)) is None:
            save_announcement(db, item)
    db.flush()


if __name__ == '__main__':
    with SessionLocal.begin() as session:
        seed(session)
    print('Données fictives disponibles. Seed idempotent terminé.')
