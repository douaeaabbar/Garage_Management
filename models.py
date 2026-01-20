from datetime import datetime
from database import db

class Voiture(db.Model):
    __tablename__ = 'voitures'
    
    id = db.Column(db.Integer, primary_key=True)
    marque = db.Column(db.String(100), nullable=False)
    modele = db.Column(db.String(100), nullable=False)
    matricule = db.Column(db.String(50), unique=True, nullable=False)
    couleur = db.Column(db.String(50), nullable=False)
    proprietaire = db.Column(db.String(200), nullable=False)
    cin_proprietaire = db.Column(db.String(50), nullable=False)
    date_premiere_visite = db.Column(db.Date, default=datetime.utcnow)
    date_derniere_visite = db.Column(db.Date, default=datetime.utcnow)
    
    # Relations
    reparations = db.relationship('Reparation', backref='voiture', cascade='all, delete-orphan', lazy=True)
    factures = db.relationship('Facture', backref='voiture', cascade='all, delete-orphan', lazy=True)
    
    def to_dict(self):
        return {
            'id': self.id,
            'marque': self.marque,
            'modele': self.modele,
            'matricule': self.matricule,
            'couleur': self.couleur,
            'proprietaire': self.proprietaire,
            'cin_proprietaire': self.cin_proprietaire,
            'date_premiere_visite': self.date_premiere_visite.strftime('%Y-%m-%d') if self.date_premiere_visite else None,
            'date_derniere_visite': self.date_derniere_visite.strftime('%Y-%m-%d') if self.date_derniere_visite else None
        }


class Reparation(db.Model):
    __tablename__ = 'reparations'
    
    id = db.Column(db.Integer, primary_key=True)
    voiture_id = db.Column(db.Integer, db.ForeignKey('voitures.id'), nullable=False)
    date = db.Column(db.Date, default=datetime.utcnow, nullable=False)
    description = db.Column(db.Text, nullable=False)
    travaux = db.Column(db.Text, nullable=False)
    cout = db.Column(db.Float, nullable=False)
    mecanicien = db.Column(db.String(200))
    
    def to_dict(self):
        return {
            'id': self.id,
            'voiture_id': self.voiture_id,
            'date': self.date.strftime('%Y-%m-%d') if self.date else None,
            'description': self.description,
            'travaux': self.travaux,
            'cout': float(self.cout),
            'mecanicien': self.mecanicien
        }


class Facture(db.Model):
    __tablename__ = 'factures'
    
    id = db.Column(db.Integer, primary_key=True)
    numero = db.Column(db.String(50), unique=True, nullable=False)
    voiture_id = db.Column(db.Integer, db.ForeignKey('voitures.id'), nullable=False)
    date = db.Column(db.Date, default=datetime.utcnow, nullable=False)
    montant = db.Column(db.Float, nullable=False)
    etat = db.Column(db.String(20), default='Non payée', nullable=False)  # 'Payée' ou 'Non payée'
    
    def to_dict(self):
        return {
            'id': self.id,
            'numero': self.numero,
            'voiture_id': self.voiture_id,
            'date': self.date.strftime('%Y-%m-%d') if self.date else None,
            'montant': float(self.montant),
            'etat': self.etat
        }