from flask import Flask, request, jsonify, send_file
from flask_cors import CORS
from datetime import datetime
import os
import csv
from io import StringIO, BytesIO
from reportlab.lib.pagesizes import A4
from reportlab.pdfgen import canvas

from database import db, init_db
from models import Voiture, Reparation, Facture

app = Flask(__name__)
CORS(app)

# Configuration
app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///garage.db'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
app.config['SECRET_KEY'] = 'maCleSuperSecrete123!@#'

# Initialiser la base de données
init_db(app)

# ============== ROUTES VOITURES ==============

@app.route('/api/voitures', methods=['GET'])
def get_voitures():
    """Récupérer toutes les voitures"""
    voitures = Voiture.query.all()
    return jsonify([v.to_dict() for v in voitures])


@app.route('/api/voitures/<int:id>', methods=['GET'])
def get_voiture(id):
    """Récupérer une voiture par ID"""
    voiture = Voiture.query.get_or_404(id)
    return jsonify(voiture.to_dict())


@app.route('/api/voitures/search/<matricule>', methods=['GET'])
def search_voiture(matricule):
    """Rechercher une voiture par matricule"""
    voiture = Voiture.query.filter_by(matricule=matricule).first()
    if voiture:
        return jsonify(voiture.to_dict())
    return jsonify({'error': 'Voiture non trouvée'}), 404


@app.route('/api/voitures', methods=['POST'])
def create_voiture():
    """Créer une nouvelle voiture"""
    data = request.json
    
    # Vérifier si le matricule existe déjà
    if Voiture.query.filter_by(matricule=data['matricule']).first():
        return jsonify({'error': 'Ce matricule existe déjà'}), 400
    
    voiture = Voiture(
        marque=data['marque'],
        modele=data['modele'],
        matricule=data['matricule'],
        couleur=data['couleur'],
        proprietaire=data['proprietaire'],
        cin_proprietaire=data['cin_proprietaire']
    )
    
    db.session.add(voiture)
    db.session.commit()
    
    return jsonify(voiture.to_dict()), 201


@app.route('/api/voitures/<int:id>', methods=['PUT'])
def update_voiture(id):
    """Mettre à jour une voiture"""
    voiture = Voiture.query.get_or_404(id)
    data = request.json
    
    voiture.marque = data.get('marque', voiture.marque)
    voiture.modele = data.get('modele', voiture.modele)
    voiture.matricule = data.get('matricule', voiture.matricule)
    voiture.couleur = data.get('couleur', voiture.couleur)
    voiture.proprietaire = data.get('proprietaire', voiture.proprietaire)
    voiture.cin_proprietaire = data.get('cin_proprietaire', voiture.cin_proprietaire)
    
    db.session.commit()
    
    return jsonify(voiture.to_dict())


@app.route('/api/voitures/<int:id>', methods=['DELETE'])
def delete_voiture(id):
    """Supprimer une voiture"""
    voiture = Voiture.query.get_or_404(id)
    db.session.delete(voiture)
    db.session.commit()
    
    return jsonify({'message': 'Voiture supprimée avec succès'}), 200


# ============== ROUTES RÉPARATIONS ==============

@app.route('/api/reparations/voiture/<int:voiture_id>', methods=['GET'])
def get_reparations(voiture_id):
    """Récupérer toutes les réparations d'une voiture"""
    reparations = Reparation.query.filter_by(voiture_id=voiture_id).all()
    return jsonify([r.to_dict() for r in reparations])


@app.route('/api/reparations', methods=['POST'])
def create_reparation():
    """Créer une nouvelle réparation"""
    data = request.json
    
    reparation = Reparation(
        voiture_id=data['voiture_id'],
        description=data['description'],
        travaux=data['travaux'],
        cout=data['cout'],
        mecanicien=data.get('mecanicien')
    )
    
    # Mettre à jour la date de dernière visite
    voiture = Voiture.query.get(data['voiture_id'])
    voiture.date_derniere_visite = datetime.utcnow()
    
    db.session.add(reparation)
    db.session.commit()
    
    return jsonify(reparation.to_dict()), 201


@app.route('/api/reparations/export/<int:voiture_id>', methods=['GET'])
def export_reparations_csv(voiture_id):
    """Exporter l'historique des réparations en CSV"""
    voiture = Voiture.query.get_or_404(voiture_id)
    reparations = Reparation.query.filter_by(voiture_id=voiture_id).all()
    
    # Créer le CSV
    output = StringIO()
    writer = csv.writer(output)
    writer.writerow(['Date', 'Description', 'Travaux', 'Coût (DH)', 'Mécanicien'])
    
    for r in reparations:
        writer.writerow([
            r.date.strftime('%Y-%m-%d'),
            r.description,
            r.travaux,
            r.cout,
            r.mecanicien or 'N/A'
        ])
    
    output.seek(0)
    
    return send_file(
        BytesIO(output.getvalue().encode('utf-8')),
        mimetype='text/csv',
        as_attachment=True,
        download_name=f'historique_{voiture.matricule}.csv'
    )


# ============== ROUTES FACTURES ==============

@app.route('/api/factures', methods=['GET'])
def get_factures():
    """Récupérer toutes les factures"""
    factures = Facture.query.all()
    return jsonify([f.to_dict() for f in factures])


@app.route('/api/factures/voiture/<int:voiture_id>', methods=['GET'])
def get_factures_voiture(voiture_id):
    """Récupérer toutes les factures d'une voiture"""
    factures = Facture.query.filter_by(voiture_id=voiture_id).all()
    return jsonify([f.to_dict() for f in factures])


@app.route('/api/factures', methods=['POST'])
def create_facture():
    """Créer une nouvelle facture"""
    data = request.json
    
    # Générer un numéro de facture
    year = datetime.now().year
    count = Facture.query.filter(Facture.numero.like(f'F-{year}-%')).count()
    numero = f"F-{year}-{str(count + 1).zfill(3)}"
    
    facture = Facture(
        numero=numero,
        voiture_id=data['voiture_id'],
        montant=data['montant'],
        etat=data.get('etat', 'Non payée')
    )
    
    db.session.add(facture)
    db.session.commit()
    
    return jsonify(facture.to_dict()), 201


@app.route('/api/factures/<int:id>/payer', methods=['PUT'])
def payer_facture(id):
    """Marquer une facture comme payée"""
    facture = Facture.query.get_or_404(id)
    facture.etat = 'Payée'
    db.session.commit()
    
    return jsonify(facture.to_dict())


@app.route('/api/factures/export/<int:id>', methods=['GET'])
def export_facture_pdf(id):
    """Exporter une facture en PDF"""
    facture = Facture.query.get_or_404(id)
    voiture = Voiture.query.get(facture.voiture_id)
    
    # Créer le PDF
    buffer = BytesIO()
    p = canvas.Canvas(buffer, pagesize=A4)
    
    # En-tête
    p.setFont("Helvetica-Bold", 20)
    p.drawString(50, 800, "FACTURE")
    
    p.setFont("Helvetica", 12)
    p.drawString(50, 770, f"Numéro: {facture.numero}")
    p.drawString(50, 750, f"Date: {facture.date.strftime('%d/%m/%Y')}")
    
    # Informations client
    p.drawString(50, 710, "CLIENT:")
    p.drawString(50, 690, f"Nom: {voiture.proprietaire}")
    p.drawString(50, 670, f"CIN: {voiture.cin_proprietaire}")
    
    # Informations véhicule
    p.drawString(50, 630, "VÉHICULE:")
    p.drawString(50, 610, f"{voiture.marque} {voiture.modele}")
    p.drawString(50, 590, f"Matricule: {voiture.matricule}")
    
    # Montant
    p.setFont("Helvetica-Bold", 14)
    p.drawString(50, 550, f"Montant: {facture.montant} DH")
    p.drawString(50, 530, f"État: {facture.etat}")
    
    p.showPage()
    p.save()
    
    buffer.seek(0)
    
    return send_file(
        buffer,
        mimetype='application/pdf',
        as_attachment=True,
        download_name=f'facture_{facture.numero}.pdf'
    )


# ============== DASHBOARD ==============

@app.route('/api/dashboard/stats', methods=['GET'])
def get_dashboard_stats():
    """Récupérer les statistiques pour le dashboard"""
    today = datetime.now().date()
    
    stats = {
        'nouvelles_voitures': Voiture.query.filter_by(date_premiere_visite=today).count(),
        'total_voitures': Voiture.query.count(),
        'factures_payees': Facture.query.filter_by(etat='Payée').count(),
        'factures_non_payees': Facture.query.filter_by(etat='Non payée').count(),
        'total_revenus': db.session.query(db.func.sum(Facture.montant)).filter_by(etat='Payée').scalar() or 0,
        'voitures_par_marque': {}
    }
    
    # Comptage par marque
    voitures = Voiture.query.all()
    for v in voitures:
        stats['voitures_par_marque'][v.marque] = stats['voitures_par_marque'].get(v.marque, 0) + 1
    
    return jsonify(stats)


# ============== INITIALISATION DONNÉES EXEMPLE ==============

@app.route('/api/init-data', methods=['POST'])
def init_example_data():
    """Initialiser la base de données avec des données d'exemple"""
    
    # Supprimer les données existantes
    Facture.query.delete()
    Reparation.query.delete()
    Voiture.query.delete()
    
    # Créer des voitures
    voiture1 = Voiture(
        marque='Renault',
        modele='Clio',
        matricule='12345-A-67',
        couleur='Blanche',
        proprietaire='Ahmed Alami',
        cin_proprietaire='AB123456',
        date_premiere_visite=datetime(2024, 1, 15).date(),
        date_derniere_visite=datetime(2025, 1, 10).date()
    )
    
    voiture2 = Voiture(
        marque='Peugeot',
        modele='208',
        matricule='54321-B-89',
        couleur='Noire',
        proprietaire='Fatima Zahra',
        cin_proprietaire='CD789012',
        date_premiere_visite=datetime(2024, 12, 1).date(),
        date_derniere_visite=datetime(2025, 1, 18).date()
    )
    
    db.session.add_all([voiture1, voiture2])
    db.session.commit()
    
    # Créer des réparations
    rep1 = Reparation(
        voiture_id=voiture1.id,
        date=datetime(2024, 1, 15).date(),
        description='Problème de freins',
        travaux='Remplacement plaquettes de frein avant',
        cout=1200,
        mecanicien='Hassan Benani'
    )
    
    rep2 = Reparation(
        voiture_id=voiture1.id,
        date=datetime(2025, 1, 10).date(),
        description='Vidange',
        travaux='Vidange moteur + filtre à huile',
        cout=450,
        mecanicien='Hassan Benani'
    )
    
    rep3 = Reparation(
        voiture_id=voiture2.id,
        date=datetime(2024, 12, 1).date(),
        description='Panne électrique',
        travaux='Remplacement batterie',
        cout=800,
        mecanicien='Youssef Kadiri'
    )
    
    db.session.add_all([rep1, rep2, rep3])
    db.session.commit()
    
    # Créer des factures
    fac1 = Facture(
        numero='F-2024-001',
        voiture_id=voiture1.id,
        date=datetime(2024, 1, 15).date(),
        montant=1200,
        etat='Payée'
    )
    
    fac2 = Facture(
        numero='F-2025-001',
        voiture_id=voiture1.id,
        date=datetime(2025, 1, 10).date(),
        montant=450,
        etat='Non payée'
    )
    
    fac3 = Facture(
        numero='F-2024-002',
        voiture_id=voiture2.id,
        date=datetime(2024, 12, 1).date(),
        montant=800,
        etat='Payée'
    )
    
    db.session.add_all([fac1, fac2, fac3])
    db.session.commit()
    
    return jsonify({'message': 'Données d\'exemple créées avec succès!'}), 201


if __name__ == '__main__':
    app.run(debug=True, port=5000)