import React, { useState, useEffect } from 'react';
import { Car, Search, Plus, Edit2, Trash2, FileText, Download, DollarSign } from 'lucide-react';

const App = () => {
    const [currentPage, setCurrentPage] = useState('dashboard');
    const [cars, setCars] = useState([]);
    const [repairs, setRepairs] = useState([]);
    const [invoices, setInvoices] = useState([]);
    const [searchMatricule, setSearchMatricule] = useState('');
    const [selectedCar, setSelectedCar] = useState(null);
    const [showForm, setShowForm] = useState(false);
    const [editingCar, setEditingCar] = useState(null);

    // Initialiser avec des données d'exemple
    useEffect(() => {
        const loadData = () => {
            const storedCars = localStorage.getItem('cars');
            const storedRepairs = localStorage.getItem('repairs');
            const storedInvoices = localStorage.getItem('invoices');

            if (storedCars) {
                setCars(JSON.parse(storedCars));
                setRepairs(JSON.parse(storedRepairs));
                setInvoices(JSON.parse(storedInvoices));
            } else {
                // Données d'exemple
                const exampleCars = [
                    {
                        id: 1,
                        marque: 'Renault',
                        modele: 'Clio',
                        matricule: '12345-A-67',
                        couleur: 'Blanche',
                        proprietaire: 'Ahmed Alami',
                        cin_proprietaire: 'AB123456',
                        date_premiere_visite: '2024-01-15',
                        date_derniere_visite: '2025-01-10'
                    },
                    {
                        id: 2,
                        marque: 'Peugeot',
                        modele: '208',
                        matricule: '54321-B-89',
                        couleur: 'Noire',
                        proprietaire: 'Fatima Zahra',
                        cin_proprietaire: 'CD789012',
                        date_premiere_visite: '2024-12-01',
                        date_derniere_visite: '2025-01-18'
                    }
                ];

                const exampleRepairs = [
                    {
                        id: 1,
                        car_id: 1,
                        date: '2024-01-15',
                        description: 'Problème de freins',
                        travaux: 'Remplacement plaquettes de frein avant',
                        cout: 1200,
                        mecanicien: 'Hassan Benani'
                    },
                    {
                        id: 2,
                        car_id: 1,
                        date: '2025-01-10',
                        description: 'Vidange',
                        travaux: 'Vidange moteur + filtre à huile',
                        cout: 450,
                        mecanicien: 'Hassan Benani'
                    },
                    {
                        id: 3,
                        car_id: 2,
                        date: '2024-12-01',
                        description: 'Panne électrique',
                        travaux: 'Remplacement batterie',
                        cout: 800,
                        mecanicien: 'Youssef Kadiri'
                    }
                ];

                const exampleInvoices = [
                    {
                        id: 1,
                        numero: 'F-2024-001',
                        car_id: 1,
                        date: '2024-01-15',
                        montant: 1200,
                        etat: 'Payée'
                    },
                    {
                        id: 2,
                        numero: 'F-2025-001',
                        car_id: 1,
                        date: '2025-01-10',
                        montant: 450,
                        etat: 'Non payée'
                    },
                    {
                        id: 3,
                        numero: 'F-2024-002',
                        car_id: 2,
                        date: '2024-12-01',
                        montant: 800,
                        etat: 'Payée'
                    }
                ];

                setCars(exampleCars);
                setRepairs(exampleRepairs);
                setInvoices(exampleInvoices);

                localStorage.setItem('cars', JSON.stringify(exampleCars));
                localStorage.setItem('repairs', JSON.stringify(exampleRepairs));
                localStorage.setItem('invoices', JSON.stringify(exampleInvoices));
            }
        };

        loadData();
    }, []);

    const saveCars = (newCars) => {
        setCars(newCars);
        localStorage.setItem('cars', JSON.stringify(newCars));
    };

    const saveRepairs = (newRepairs) => {
        setRepairs(newRepairs);
        localStorage.setItem('repairs', JSON.stringify(newRepairs));
    };

    const saveInvoices = (newInvoices) => {
        setInvoices(newInvoices);
        localStorage.setItem('invoices', JSON.stringify(newInvoices));
    };

    const handleAddCar = (carData) => {
        const newCar = {
            ...carData,
            id: cars.length > 0 ? Math.max(...cars.map(c => c.id)) + 1 : 1,
            date_premiere_visite: new Date().toISOString().split('T')[0],
            date_derniere_visite: new Date().toISOString().split('T')[0]
        };
        saveCars([...cars, newCar]);
        setShowForm(false);
    };

    const handleEditCar = (carData) => {
        const updatedCars = cars.map(car =>
            car.id === editingCar.id ? { ...car, ...carData } : car
        );
        saveCars(updatedCars);
        setEditingCar(null);
        setShowForm(false);
    };

    const handleDeleteCar = (carId) => {
        if (window.confirm('Êtes-vous sûr de vouloir supprimer cette voiture ?')) {
            saveCars(cars.filter(car => car.id !== carId));
            saveRepairs(repairs.filter(r => r.car_id !== carId));
            saveInvoices(invoices.filter(i => i.car_id !== carId));
        }
    };

    const handleSearch = () => {
        const car = cars.find(c => c.matricule.toLowerCase() === searchMatricule.toLowerCase());
        if (car) {
            setSelectedCar(car);
            setCurrentPage('car-details');
        } else {
            alert('Aucune voiture trouvée avec ce matricule');
        }
    };

    const handleAddRepair = (repairData) => {
        const newRepair = {
            ...repairData,
            id: repairs.length > 0 ? Math.max(...repairs.map(r => r.id)) + 1 : 1,
            car_id: selectedCar.id,
            date: new Date().toISOString().split('T')[0]
        };
        saveRepairs([...repairs, newRepair]);

        const newInvoice = {
            id: invoices.length > 0 ? Math.max(...invoices.map(i => i.id)) + 1 : 1,
            numero: `F-${new Date().getFullYear()}-${String(invoices.length + 1).padStart(3, '0')}`,
            car_id: selectedCar.id,
            date: new Date().toISOString().split('T')[0],
            montant: parseFloat(repairData.cout),
            etat: 'Non payée'
        };
        saveInvoices([...invoices, newInvoice]);

        const updatedCars = cars.map(car =>
            car.id === selectedCar.id
                ? { ...car, date_derniere_visite: new Date().toISOString().split('T')[0] }
                : car
        );
        saveCars(updatedCars);
        setSelectedCar(updatedCars.find(c => c.id === selectedCar.id));
    };

    const downloadHistory = (car) => {
        const carRepairs = repairs.filter(r => r.car_id === car.id);
        let csv = 'Date,Description,Travaux,Coût,Mécanicien\n';
        carRepairs.forEach(r => {
            csv += `${r.date},"${r.description}","${r.travaux}",${r.cout},${r.mecanicien || 'N/A'}\n`;
        });

        const blob = new Blob([csv], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `historique_${car.matricule}.csv`;
        a.click();
    };

    const Dashboard = () => {
        const today = new Date().toISOString().split('T')[0];
        const newCarsToday = cars.filter(c => c.date_premiere_visite === today).length;
        const totalCars = cars.length;
        const carsByBrand = cars.reduce((acc, car) => {
            acc[car.marque] = (acc[car.marque] || 0) + 1;
            return acc;
        }, {});
        const paidInvoices = invoices.filter(i => i.etat === 'Payée').length;
        const unpaidInvoices = invoices.filter(i => i.etat === 'Non payée').length;
        const totalRevenue = invoices.filter(i => i.etat === 'Payée').reduce((sum, i) => sum + i.montant, 0);

        return (
            <div className="space-y-6">
                <h1 className="text-3xl font-bold text-gray-800">Tableau de Bord</h1>

                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div className="bg-blue-50 p-6 rounded-lg border border-blue-200">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-600">Nouvelles voitures</p>
                                <p className="text-3xl font-bold text-blue-600">{newCarsToday}</p>
                            </div>
                            <Plus className="text-blue-600" size={32} />
                        </div>
                    </div>

                    <div className="bg-green-50 p-6 rounded-lg border border-green-200">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-600">Total voitures</p>
                                <p className="text-3xl font-bold text-green-600">{totalCars}</p>
                            </div>
                            <Car className="text-green-600" size={32} />
                        </div>
                    </div>

                    <div className="bg-purple-50 p-6 rounded-lg border border-purple-200">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-600">Factures payées</p>
                                <p className="text-3xl font-bold text-purple-600">{paidInvoices}</p>
                            </div>
                            <FileText className="text-purple-600" size={32} />
                        </div>
                    </div>

                    <div className="bg-orange-50 p-6 rounded-lg border border-orange-200">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-600">Revenus (DH)</p>
                                <p className="text-2xl font-bold text-orange-600">{totalRevenue.toFixed(2)}</p>
                            </div>
                            <DollarSign className="text-orange-600" size={32} />
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="bg-white p-6 rounded-lg border">
                        <h2 className="text-xl font-bold mb-4">Voitures par marque</h2>
                        <div className="space-y-2">
                            {Object.entries(carsByBrand).map(([brand, count]) => (
                                <div key={brand} className="flex justify-between items-center p-3 bg-gray-50 rounded">
                                    <span className="font-medium">{brand}</span>
                                    <span className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm font-semibold">{count}</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="bg-white p-6 rounded-lg border">
                        <h2 className="text-xl font-bold mb-4">Statistiques factures</h2>
                        <div className="space-y-4">
                            <div className="flex justify-between items-center p-3 bg-green-50 rounded">
                                <span className="font-medium">Payées</span>
                                <span className="bg-green-600 text-white px-3 py-1 rounded-full text-sm font-semibold">{paidInvoices}</span>
                            </div>
                            <div className="flex justify-between items-center p-3 bg-red-50 rounded">
                                <span className="font-medium">Non payées</span>
                                <span className="bg-red-600 text-white px-3 py-1 rounded-full text-sm font-semibold">{unpaidInvoices}</span>
                            </div>
                            <div className="flex justify-between items-center p-3 bg-blue-50 rounded">
                                <span className="font-medium">Total revenus</span>
                                <span className="text-blue-600 font-bold text-lg">{totalRevenue.toFixed(2)} DH</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        );
    };

    const CarForm = ({ car, onSubmit, onCancel }) => {
        const [formData, setFormData] = useState(car || {
            marque: '',
            modele: '',
            matricule: '',
            couleur: '',
            proprietaire: '',
            cin_proprietaire: ''
        });

        const handleSubmit = (e) => {
            e.preventDefault();
            onSubmit(formData);
        };

        return (
            <form onSubmit={handleSubmit} className="bg-white p-6 rounded-lg border space-y-4">
                <h2 className="text-2xl font-bold mb-4">{car ? 'Modifier' : 'Ajouter'} une voiture</h2>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium mb-1">Marque *</label>
                        <input
                            type="text"
                            required
                            className="w-full p-2 border rounded"
                            value={formData.marque}
                            onChange={(e) => setFormData({ ...formData, marque: e.target.value })}
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium mb-1">Modèle *</label>
                        <input
                            type="text"
                            required
                            className="w-full p-2 border rounded"
                            value={formData.modele}
                            onChange={(e) => setFormData({ ...formData, modele: e.target.value })}
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium mb-1">Matricule *</label>
                        <input
                            type="text"
                            required
                            className="w-full p-2 border rounded"
                            value={formData.matricule}
                            onChange={(e) => setFormData({ ...formData, matricule: e.target.value })}
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium mb-1">Couleur *</label>
                        <input
                            type="text"
                            required
                            className="w-full p-2 border rounded"
                            value={formData.couleur}
                            onChange={(e) => setFormData({ ...formData, couleur: e.target.value })}
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium mb-1">Propriétaire *</label>
                        <input
                            type="text"
                            required
                            className="w-full p-2 border rounded"
                            value={formData.proprietaire}
                            onChange={(e) => setFormData({ ...formData, proprietaire: e.target.value })}
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium mb-1">CIN Propriétaire *</label>
                        <input
                            type="text"
                            required
                            className="w-full p-2 border rounded"
                            value={formData.cin_proprietaire}
                            onChange={(e) => setFormData({ ...formData, cin_proprietaire: e.target.value })}
                        />
                    </div>
                </div>

                <div className="flex gap-2 pt-4">
                    <button type="submit" className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700">
                        {car ? 'Mettre à jour' : 'Ajouter'}
                    </button>
                    <button type="button" onClick={onCancel} className="bg-gray-300 px-6 py-2 rounded hover:bg-gray-400">
                        Annuler
                    </button>
                </div>
            </form>
        );
    };

    const CarsManagement = () => {
        return (
            <div className="space-y-6">
                <div className="flex justify-between items-center">
                    <h1 className="text-3xl font-bold text-gray-800">Gestion des Voitures</h1>
                    <button
                        onClick={() => {
                            setEditingCar(null);
                            setShowForm(true);
                        }}
                        className="bg-blue-600 text-white px-4 py-2 rounded flex items-center gap-2 hover:bg-blue-700"
                    >
                        <Plus size={20} /> Ajouter une voiture
                    </button>
                </div>

                {showForm && (
                    <CarForm
                        car={editingCar}
                        onSubmit={editingCar ? handleEditCar : handleAddCar}
                        onCancel={() => {
                            setShowForm(false);
                            setEditingCar(null);
                        }}
                    />
                )}

                <div className="bg-white rounded-lg border overflow-hidden">
                    <table className="w-full">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="p-3 text-left">Matricule</th>
                                <th className="p-3 text-left">Marque</th>
                                <th className="p-3 text-left">Modèle</th>
                                <th className="p-3 text-left">Propriétaire</th>
                                <th className="p-3 text-left">Dernière visite</th>
                                <th className="p-3 text-left">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {cars.map(car => (
                                <tr key={car.id} className="border-t hover:bg-gray-50">
                                    <td className="p-3 font-medium">{car.matricule}</td>
                                    <td className="p-3">{car.marque}</td>
                                    <td className="p-3">{car.modele}</td>
                                    <td className="p-3">{car.proprietaire}</td>
                                    <td className="p-3">{car.date_derniere_visite}</td>
                                    <td className="p-3">
                                        <div className="flex gap-2">
                                            <button
                                                onClick={() => {
                                                    setEditingCar(car);
                                                    setShowForm(true);
                                                }}
                                                className="text-blue-600 hover:text-blue-800"
                                            >
                                                <Edit2 size={18} />
                                            </button>
                                            <button
                                                onClick={() => handleDeleteCar(car.id)}
                                                className="text-red-600 hover:text-red-800"
                                            >
                                                <Trash2 size={18} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        );
    };

    const SearchCar = () => {
        return (
            <div className="space-y-6">
                <h1 className="text-3xl font-bold text-gray-800">Rechercher une Voiture</h1>

                <div className="bg-white p-6 rounded-lg border">
                    <div className="flex gap-4 items-end">
                        <div className="flex-1">
                            <label className="block text-sm font-medium mb-1">Matricule</label>
                            <input
                                type="text"
                                className="w-full p-3 border rounded"
                                placeholder="Ex: 12345-A-67"
                                value={searchMatricule}
                                onChange={(e) => setSearchMatricule(e.target.value)}
                                onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                            />
                        </div>
                        <button
                            onClick={handleSearch}
                            className="bg-blue-600 text-white px-6 py-3 rounded flex items-center gap-2 hover:bg-blue-700"
                        >
                            <Search size={20} /> Rechercher
                        </button>
                    </div>
                </div>
            </div>
        );
    };

    const CarDetails = () => {
        const [showRepairForm, setShowRepairForm] = useState(false);
        const [repairData, setRepairData] = useState({
            description: '',
            travaux: '',
            cout: '',
            mecanicien: ''
        });

        const carRepairs = repairs.filter(r => r.car_id === selectedCar.id);
        const carInvoices = invoices.filter(i => i.car_id === selectedCar.id);

        const handleRepairSubmit = (e) => {
            e.preventDefault();
            handleAddRepair(repairData);
            setRepairData({ description: '', travaux: '', cout: '', mecanicien: '' });
            setShowRepairForm(false);
        };

        return (
            <div className="space-y-6">
                <div className="flex justify-between items-center">
                    <h1 className="text-3xl font-bold text-gray-800">Détails de la Voiture</h1>
                    <button
                        onClick={() => setCurrentPage('search')}
                        className="bg-gray-300 px-4 py-2 rounded hover:bg-gray-400"
                    >
                        Retour
                    </button>
                </div>

                <div className="bg-white p-6 rounded-lg border">
                    <h2 className="text-xl font-bold mb-4">Informations</h2>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                        <div>
                            <p className="text-sm text-gray-600">Matricule</p>
                            <p className="font-semibold">{selectedCar.matricule}</p>
                        </div>
                        <div>
                            <p className="text-sm text-gray-600">Marque</p>
                            <p className="font-semibold">{selectedCar.marque}</p>
                        </div>
                        <div>
                            <p className="text-sm text-gray-600">Modèle</p>
                            <p className="font-semibold">{selectedCar.modele}</p>
                        </div>
                        <div>
                            <p className="text-sm text-gray-600">Couleur</p>
                            <p className="font-semibold">{selectedCar.couleur}</p>
                        </div>
                        <div>
                            <p className="text-sm text-gray-600">Propriétaire</p>
                            <p className="font-semibold">{selectedCar.proprietaire}</p>
                        </div>
                        <div>
                            <p className="text-sm text-gray-600">CIN</p>
                            <p className="font-semibold">{selectedCar.cin_proprietaire}</p>
                        </div>
                    </div>
                </div>

                <div className="bg-white p-6 rounded-lg border">
                    <div className="flex justify-between items-center mb-4">
                        <h2 className="text-xl font-bold">Historique des Réparations</h2>
                        <div className="flex gap-2">
                            <button
                                onClick={() => downloadHistory(selectedCar)}
                                className="bg-green-600 text-white px-4 py-2 rounded flex items-center gap-2 hover:bg-green-700"
                            >
                                <Download size={18} /> Télécharger CSV
                            </button>
                            <button
                                onClick={() => setShowRepairForm(!showRepairForm)}
                                className="bg-blue-600 text-white px-4 py-2 rounded flex items-center gap-2 hover:bg-blue-700"
                            >
                                <Plus size={18} /> Nouvelle réparation
                            </button>
                        </div>
                    </div>

                    {showRepairForm && (
                        <form onSubmit={handleRepairSubmit} className="mb-6 p-4 bg-gray-50 rounded space-y-3">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium mb-1">Description *</label>
                                    <input
                                        type="text"
                                        required
                                        className="w-full p-2 border rounded"
                                        value={repairData.description}
                                        onChange={(e) => setRepairData({ ...repairData, description: e.target.value })}
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium mb-1">Coût (DH) *</label>
                                    <input
                                        type="number"
                                        required
                                        step="0.01"
                                        className="w-full p-2 border rounded"
                                        value={repairData.cout}
                                        onChange={(e) => setRepairData({ ...repairData, cout: e.target.value })}
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium mb-1">Travaux effectués *</label>
                                    <input
                                        type="text"
                                        required
                                        className="w-full p-2 border rounded"
                                        value={repairData.travaux}
                                        onChange={(e) => setRepairData({ ...repairData, travaux: e.target.value })}
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium mb-1">Mécanicien</label>
                                    <input
                                        type="text"
                                        className="w-full p-2 border rounded"
                                        value={repairData.mecanicien}
                                        onChange={(e) => setRepairData({ ...repairData, mecanicien: e.target.value })}
                                    />
                                </div>
                            </div>
                            <div className="flex gap-2">
                                <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">
                                    Ajouter
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setShowRepairForm(false)}
                                    className="bg-gray-300 px-4 py-2 rounded hover:bg-gray-400"
                                >
                                    Annuler
                                </button>
                            </div>
                        </form>
                    )}

                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="p-3 text-left">Date</th>
                                    <th className="p-3 text-left">Description</th>
                                    <th className="p-3 text-left">Travaux</th>
                                    <th className="p-3 text-left">Coût (DH)</th>
                                    <th className="p-3 text-left">Mécanicien</th>
                                </tr>
                            </thead>
                            <tbody>
                                {carRepairs.map(repair => (
                                    <tr key={repair.id} className="border-t">
                                        <td className="p-3">{repair.date}</td>
                                        <td className="p-3">{repair.description}</td>
                                        <td className="p-3">{repair.travaux}</td>
                                        <td className="p-3 font-semibold">{repair.cout} DH</td>
                                        <td className="p-3">{repair.mecanicien || 'N/A'}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

                <div className="bg-white p-6 rounded-lg border">
                    <h2 className="text-xl font-bold mb-4">Factures</h2>
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="p-3 text-left">Numéro</th>
                                    <th className="p-3 text-left">Date</th>
                                    <th className="p-3 text-left">Montant (DH)</th>
                                    <th className="p-3 text-left">État</th>
                                </tr>
                            </thead>
                            <tbody>
                                {carInvoices.map(invoice => (
                                    <tr key={invoice.id} className="border-t">
                                        <td className="p-3 font-medium">{invoice.numero}</td>
                                        <td className="p-3">{invoice.date}</td>
                                        <td className="p-3 font-semibold">{invoice.montant} DH</td>
                                        <td className="p-3">
                                            <span className={`px-3 py-1 rounded-full text-sm font-semibold ${invoice.etat === 'Payée'
                                                ? 'bg-green-100 text-green-800'
                                                : 'bg-red-100 text-red-800'
                                                }`}>
                                                {invoice.etat}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        );
    };

    return (
        <div className="min-h-screen bg-gray-100">
            <nav className="bg-white shadow-md">
                <div className="max-w-7xl mx-auto px-4">
                    <div className="flex justify-between items-center h-16">
                        <div className="flex items-center gap-2">
                            <Car className="text-blue-600" size={32} />
                            <span className="text-xl font-bold text-gray-800">Garage Manager</span>
                        </div>
                        <div className="flex gap-4">
                            <button
                                onClick={() => setCurrentPage('dashboard')}
                                className={`px-4 py-2 rounded ${currentPage === 'dashboard'
                                    ? 'bg-blue-600 text-white'
                                    : 'text-gray-700 hover:bg-gray-200'
                                    }`}
                            >
                                Dashboard
                            </button>
                            <button
                                onClick={() => setCurrentPage('cars')}
                                className={`px-4 py-2 rounded ${currentPage === 'cars'
                                    ? 'bg-blue-600 text-white'
                                    : 'text-gray-700 hover:bg-gray-200'
                                    }`}
                            >
                                Voitures
                            </button>
                            <button
                                onClick={() => setCurrentPage('search')}
                                className={`px-4 py-2 rounded ${currentPage === 'search'
                                    ? 'bg-blue-600 text-white'
                                    : 'text-gray-700 hover:bg-gray-200'
                                    }`}
                            >
                                Rechercher
                            </button>
                        </div>
                    </div>
                </div>
            </nav>

            <main className="max-w-7xl mx-auto p-6">
                {currentPage === 'dashboard' && <Dashboard />}
                {currentPage === 'cars' && <CarsManagement />}
                {currentPage === 'search' && <SearchCar />}
                {currentPage === 'car-details' && selectedCar && <CarDetails />}
            </main>
        </div>
    );
};

export default App;