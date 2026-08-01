import React, { useState } from 'react';
import { X, CheckSquare, CheckCircle2 } from 'lucide-react';

interface ChecklistModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ChecklistModal: React.FC<ChecklistModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  const [checkedItems, setCheckedItems] = useState<Record<number, boolean>>({});

  const items = [
    "1. Contrôle quotidien de la caisse espèces (Comptage billetage physique vs solde logiciel)",
    "2. Saisie immédiate des mouvements Mobile Money (Wave, Orange Money, MTN MoMo)",
    "3. Vérification de la présence des pièces justificatives (Reçus / Factures) pour toute dépense > 5 000 FCFA",
    "4. Contrôle du respect du plafond maximal de caisse autorisé",
    "5. Relance systématique des factures clients en retard d encaissement",
    "6. Inscription des frais de transaction (1% Wave / OM) dans la catégorie dédiée",
    "7. Validation des échéances prévisionnelles à 30 jours (Salaires, Loyer, Taxe)",
    "8. Rapprochement bancaire hebdomadaire avec les relevés d extrait de compte",
    "9. Séparation hermétique entre finances personnelles du gérant et caisse de l entreprise",
    "10. Archivage physique et numérique des pièces justificatives du mois"
  ];

  const toggleCheck = (idx: number) => {
    setCheckedItems(prev => ({ ...prev, [idx]: !prev[idx] }));
  };

  const completedCount = Object.values(checkedItems).filter(Boolean).length;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
      <div className="bg-white rounded-2xl shadow-2xl max-w-xl w-full p-6 border border-slate-100 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-emerald-50 text-emerald-600">
              <CheckSquare className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-800 text-lg">Checklist de Validation Terrain</h3>
              <p className="text-xs text-slate-500">10 points de contrôle d exploitation quotidienne</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 text-slate-400 hover:text-slate-600">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="my-4 p-3 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center justify-between text-xs font-bold text-emerald-900">
          <span>Progression de la vérification :</span>
          <span className="text-sm">{completedCount} / {items.length} ({Math.round((completedCount / items.length) * 100)}%)</span>
        </div>

        <div className="space-y-2.5">
          {items.map((item, idx) => {
            const isChecked = !!checkedItems[idx];
            return (
              <div
                key={idx}
                onClick={() => toggleCheck(idx)}
                className={`p-3 rounded-xl border text-xs font-medium transition-all cursor-pointer flex items-center justify-between ${
                  isChecked
                    ? 'bg-emerald-50/80 border-emerald-300 text-emerald-950'
                    : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                }`}
              >
                <div className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={isChecked}
                    onChange={() => {}}
                    className="w-4 h-4 text-emerald-600 rounded focus:ring-emerald-500"
                  />
                  <span>{item}</span>
                </div>
                {isChecked && <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />}
              </div>
            );
          })}
        </div>

        <div className="mt-6 pt-4 border-t border-slate-100 text-right">
          <button
            onClick={onClose}
            className="px-5 py-2 bg-slate-900 text-white font-bold rounded-xl text-xs"
          >
            Fermer la Checklist
          </button>
        </div>
      </div>
    </div>
  );
};
