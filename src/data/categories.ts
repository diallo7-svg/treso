import { Category } from '../types';

export const RECOMMENDED_CATEGORIES: Category[] = [
  // Encaissements (Entrées)
  {
    id: 'cat-01',
    name: 'Ventes & Prestations',
    type: 'INCOME',
    subcategories: ['Vente de marchandises', 'Prestation de services', 'Acomptes clients', 'Vente comptant'],
    color: '#10B981'
  },
  {
    id: 'cat-02',
    name: 'Financements & Subventions',
    type: 'INCOME',
    subcategories: ['Apport en capital / associé', 'Emprunt bancaire', 'Subvention / Don', 'Remboursement prêt'],
    color: '#059669'
  },
  {
    id: 'cat-03',
    name: 'Autres Encaissements',
    type: 'INCOME',
    subcategories: ['Remboursement impôt', 'Restitution caution', 'Produits financiers', 'Divers encaissements'],
    color: '#34D399'
  },

  // Décaissements (Sorties)
  {
    id: 'cat-04',
    name: 'Achats & Fournisseurs',
    type: 'EXPENSE',
    subcategories: ['Achats de marchandises', 'Matières premières', 'Emballages & fournitures', 'Acomptes fournisseurs'],
    color: '#EF4444'
  },
  {
    id: 'cat-05',
    name: 'Salaires & Personnel',
    type: 'EXPENSE',
    subcategories: ['Salaires net', 'Cotisations sociales / CNSS', 'Primes & Gratifications', 'Avances sur salaire'],
    color: '#F59E0B'
  },
  {
    id: 'cat-06',
    name: 'Loyer & Locaux',
    type: 'EXPENSE',
    subcategories: ['Loyer commercial', 'Charges locatives', 'Électricité / Eau (CIE, SDE, SENELEC, etc.)', 'Entretien & Réparations'],
    color: '#6366F1'
  },
  {
    id: 'cat-07',
    name: 'Transport & Carburant',
    type: 'EXPENSE',
    subcategories: ['Carburant & Vidange', 'Transport personnel', 'Frais d expedition / Livraisons', 'Entretien véhicule'],
    color: '#8B5CF6'
  },
  {
    id: 'cat-08',
    name: 'Frais Financiers & Mobile Money',
    type: 'EXPENSE',
    subcategories: ['Frais de retrait Mobile Money', 'Frais d envoi Wave / Orange Money / Moov Money', 'Agios & Frais bancaires', 'Commission TPE / POS'],
    color: '#EC4899'
  },
  {
    id: 'cat-09',
    name: 'Impôts, Taxes & Patente',
    type: 'EXPENSE',
    subcategories: ['Impôt sur le bénéfice / Synthétique', 'TVA', 'Patente & Licence', 'Taxes municipales / Voirie'],
    color: '#DC2626'
  },
  {
    id: 'cat-10',
    name: 'Communication & Marketing',
    type: 'EXPENSE',
    subcategories: ['Internet & Téléphone', 'Publicité Facebook / Whatsapp', 'Imprimerie & Flyers', 'Abonnements logiciels'],
    color: '#3B82F6'
  },
  {
    id: 'cat-11',
    name: 'Équipements & Investissements',
    type: 'EXPENSE',
    subcategories: ['Achat matériel informatique', 'Mobilier de bureau', 'Outillage & Machines', 'Caution locative'],
    color: '#0EA5E9'
  },

  // Transferts
  {
    id: 'cat-12',
    name: 'Transfert Interne',
    type: 'BOTH',
    subcategories: ['Alimentation caisse depuis banque', 'Dépôt banque depuis caisse', 'Transfert Banque vers Mobile Money', 'Retrait Mobile Money vers Caisse'],
    color: '#64748B'
  }
];
