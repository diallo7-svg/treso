import React, { useState } from 'react';
import {
  X,
  Printer,
  Share2,
  CheckCircle2,
  Receipt,
  Building,
  User,
  Phone,
  Calendar,
  CreditCard,
  Plus,
  Send,
  FileCheck
} from 'lucide-react';

interface ReceiptModalProps {
  isOpen: boolean;
  onClose: () => void;
  currency: string;
  onAddTransaction?: (tx: {
    date: string;
    description: string;
    amount: number;
    type: 'INFLOW';
    category: string;
    accountId: string;
    status: 'REALISE';
    notes?: string;
  }) => void;
}

export const ReceiptModal: React.FC<ReceiptModalProps> = ({
  isOpen,
  onClose,
  currency,
  onAddTransaction
}) => {
  // Preset Templates
  const presets = [
    {
      title: 'Licence Unique Trésorerie Pro',
      amount: 25000,
      description: 'Acquisition Licence Unique & Déploiement Logiciel Trésorerie Pro (Sans abonnement mensuel)'
    },
    {
      title: 'Pack Entreprise & Support Premium',
      amount: 50000,
      description: 'Licence Illimitée Trésorerie Pro + Formation Caissiers & Assistance Prioritaire WhatsApp'
    },
    {
      title: 'Abonnement Mensuel Solution Caisse',
      amount: 5000,
      description: 'Redevance Mensuelle Solution de Gestion de Caisse & Wallets Mobile Money'
    }
  ];

  const todayStr = new Date().toISOString().split('T')[0];
  const autoNumber = `REC-${new Date().getFullYear()}${String(new Date().getMonth() + 1).padStart(2, '0')}${String(new Date().getDate()).padStart(2, '0')}-${Math.floor(1000 + Math.random() * 9000)}`;

  const [receiptNumber, setReceiptNumber] = useState(autoNumber);
  const [date, setDate] = useState(todayStr);
  const [vendorCompany, setVendorCompany] = useState('Trésorerie Pro Solutions');
  const [vendorContact, setVendorContact] = useState('+221 77 000 00 00');
  const [clientName, setClientName] = useState('Boutique Commerce & PME');
  const [clientPhone, setClientPhone] = useState('+221 78 123 45 67');
  const [itemDescription, setItemDescription] = useState(presets[0].description);
  const [amount, setAmount] = useState<number>(presets[0].amount);
  const [paymentMethod, setPaymentMethod] = useState<string>('Wave');
  const [transactionRef, setTransactionRef] = useState<string>(`WAVE-TX-${Math.floor(10000000 + Math.random() * 90000000)}`);
  const [addedToJournal, setAddedToJournal] = useState(false);

  if (!isOpen) return null;

  const handleApplyPreset = (preset: typeof presets[0]) => {
    setItemDescription(preset.description);
    setAmount(preset.amount);
  };

  const handlePrint = () => {
    window.print();
  };

  const handleRecordInJournal = () => {
    if (onAddTransaction) {
      onAddTransaction({
        date,
        description: `Vente Licence - Reçu N° ${receiptNumber} (${clientName})`,
        amount,
        type: 'INFLOW',
        category: 'Ventes produits / prestations',
        accountId: paymentMethod.toLowerCase().includes('wave') ? 'acc-2' : 'acc-1',
        status: 'REALISE',
        notes: `Facture/Reçu N° ${receiptNumber} payé via ${paymentMethod} (Réf: ${transactionRef})`
      });
      setAddedToJournal(true);
      setTimeout(() => setAddedToJournal(false), 4000);
    }
  };

  const whatsappMessage = `🧾 *REÇU D'ENCAISSEMENT OFFICIEL - PAYÉ*
----------------------------------------
*Facture / Reçu N° :* ${receiptNumber}
*Date :* ${date}
*Émetteur :* ${vendorCompany} (${vendorContact})

👤 *CLIENT :*
${clientName} (${clientPhone})

📦 *DÉSIGNATION :*
${itemDescription}

💰 *MONTANT TOTAL PAYÉ :* ${amount.toLocaleString('fr-FR')} ${currency}
💳 *MODE DE RÈGLEMENT :* ${paymentMethod}
🔢 *RÉFÉRENCE TRANSACTION :* ${transactionRef}

✅ *STATUT : PAYÉ EN TOTALITÉ*
----------------------------------------
Merci pour votre confiance !
Conservez ce message comme reçu d'achat officiel.`;

  const handleShareWhatsApp = () => {
    const encoded = encodeURIComponent(whatsappMessage);
    window.open(`https://wa.me/${clientPhone.replace(/[^0-9]/g, '')}?text=${encoded}`, '_blank');
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-4xl w-full max-h-[92vh] flex flex-col overflow-hidden my-auto">
        {/* Header */}
        <div className="bg-slate-900 text-white p-5 flex items-center justify-between border-b border-slate-800 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center">
              <Receipt className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white tracking-tight flex items-center gap-2">
                Générateur de Factures & Reçus d'Encaissement
                <span className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase bg-emerald-500 text-slate-950">
                  Mention "PAYÉ"
                </span>
              </h2>
              <p className="text-xs text-slate-400">Émettez un reçu officiel pour votre client lors du paiement</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white rounded-xl hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1">
          {/* Quick Presets */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-700 block uppercase tracking-wider">
              1. Modèles Prédéfinis d'Offres (Paiement Unique)
            </label>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {presets.map((p, idx) => (
                <button
                  key={idx}
                  onClick={() => handleApplyPreset(p)}
                  type="button"
                  className={`p-3 rounded-2xl border text-left transition-all text-xs space-y-1 cursor-pointer ${
                    amount === p.amount
                      ? 'border-emerald-500 bg-emerald-50/60 ring-2 ring-emerald-500/20'
                      : 'border-slate-200 bg-slate-50 hover:bg-slate-100/80'
                  }`}
                >
                  <div className="font-bold text-slate-900 flex justify-between">
                    <span>{p.title}</span>
                    <span className="text-emerald-600 font-black">{p.amount.toLocaleString('fr-FR')} FCFA</span>
                  </div>
                  <p className="text-[11px] text-slate-500 line-clamp-2">{p.description}</p>
                </button>
              ))}
            </div>
          </div>

          {/* Customization Form */}
          <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-4 text-xs">
            <div className="font-bold text-slate-800 border-b border-slate-200 pb-2 flex items-center gap-2">
              <FileCheck className="w-4 h-4 text-emerald-600" />
              <span>2. Personnalisation des Détails de la Facture / Reçu</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-slate-600 font-medium mb-1">N° Facture / Reçu</label>
                <input
                  type="text"
                  value={receiptNumber}
                  onChange={e => setReceiptNumber(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl font-mono text-slate-900 font-bold focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-slate-600 font-medium mb-1">Date d'Émission</label>
                <input
                  type="date"
                  value={date}
                  onChange={e => setDate(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl font-bold text-slate-900 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-slate-600 font-medium mb-1">Société Émettrice</label>
                <input
                  type="text"
                  value={vendorCompany}
                  onChange={e => setVendorCompany(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl font-bold text-slate-900 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-slate-600 font-medium mb-1">Client (Nom / Entreprise)</label>
                <input
                  type="text"
                  value={clientName}
                  onChange={e => setClientName(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl font-bold text-slate-900 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-slate-600 font-medium mb-1">Téléphone Client (WhatsApp)</label>
                <input
                  type="text"
                  value={clientPhone}
                  onChange={e => setClientPhone(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl font-mono font-bold text-slate-900 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-slate-600 font-medium mb-1">Mode de Règlement</label>
                <select
                  value={paymentMethod}
                  onChange={e => setPaymentMethod(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl font-bold text-slate-900 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                >
                  <option value="Wave">Wave</option>
                  <option value="Moov Money">Moov Money (Flooz)</option>
                  <option value="Orange Money">Orange Money</option>
                  <option value="MTN Mobile Money">MTN Mobile Money</option>
                  <option value="Espèces (Caisse)">Espèces (Caisse)</option>
                  <option value="Virement Bancaire">Virement Bancaire</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="md:col-span-2">
                <label className="block text-slate-600 font-medium mb-1">Désignation du Produit / Service</label>
                <input
                  type="text"
                  value={itemDescription}
                  onChange={e => setItemDescription(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-slate-900 font-medium focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-slate-600 font-medium mb-1">Montant Payé ({currency})</label>
                <input
                  type="number"
                  value={amount}
                  onChange={e => setAmount(Number(e.target.value))}
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl font-black text-emerald-700 text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-slate-600 font-medium mb-1">Référence ID Transaction / Reçu</label>
              <input
                type="text"
                value={transactionRef}
                onChange={e => setTransactionRef(e.target.value)}
                className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl font-mono text-slate-800 text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              />
            </div>
          </div>

          {/* Printable Official Receipt Preview Box */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-700 block uppercase tracking-wider">
              3. Aperçu Direct du Reçu Officiel (A4 & PDF Imprimable)
            </label>

            <div
              id="printable-receipt"
              className="bg-white p-8 rounded-2xl border-2 border-slate-300 shadow-md space-y-6 text-slate-800 font-sans print:m-0 print:p-8 print:border-none print:shadow-none"
            >
              {/* Receipt Top Header */}
              <div className="flex items-start justify-between border-b-2 border-slate-800 pb-6 gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-xl bg-slate-900 text-emerald-400 font-black text-lg flex items-center justify-center border border-emerald-500">
                      T
                    </div>
                    <span className="text-lg font-black tracking-tight text-slate-900 uppercase">
                      {vendorCompany}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500">Solutions de Gestion Financière & Logiciels PME</p>
                  <p className="text-xs font-mono text-slate-600">Contact / Support : {vendorContact}</p>
                </div>

                <div className="text-right space-y-1">
                  <span className="inline-block px-3 py-1 bg-slate-900 text-white text-xs font-black uppercase tracking-widest rounded-lg">
                    REÇU D'ENCAISSEMENT
                  </span>
                  <div className="text-xs font-mono font-bold text-slate-700">
                    N° : {receiptNumber}
                  </div>
                  <div className="text-xs text-slate-500">
                    Date : {new Date(date).toLocaleDateString('fr-FR', { day: '2-digit', month: 'long', year: 'numeric' })}
                  </div>
                </div>
              </div>

              {/* Client & Payment Info */}
              <div className="grid grid-cols-2 gap-6 bg-slate-50 p-4 rounded-xl border border-slate-200 text-xs">
                <div>
                  <span className="text-[10px] font-bold uppercase text-slate-400 block mb-1">REÇU DE :</span>
                  <p className="font-bold text-slate-900 text-sm">{clientName}</p>
                  <p className="text-slate-600 font-mono">Tél / WhatsApp : {clientPhone}</p>
                </div>

                <div>
                  <span className="text-[10px] font-bold uppercase text-slate-400 block mb-1">RÈGLEMENT EFFECTUÉ PAR :</span>
                  <p className="font-bold text-slate-900 text-sm">{paymentMethod}</p>
                  <p className="text-slate-600 font-mono">Réf Tx : {transactionRef}</p>
                </div>
              </div>

              {/* Items Table */}
              <div className="border border-slate-300 rounded-xl overflow-hidden">
                <table className="w-full text-xs text-left">
                  <thead className="bg-slate-900 text-white uppercase text-[10px] font-bold">
                    <tr>
                      <th className="px-4 py-3">Désignation de la Prestation / Produit</th>
                      <th className="px-4 py-3 text-center">Qté</th>
                      <th className="px-4 py-3 text-right">Montant Payé</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 font-medium">
                    <tr>
                      <td className="px-4 py-3.5 text-slate-900 font-bold">
                        {itemDescription}
                      </td>
                      <td className="px-4 py-3.5 text-center font-bold">1</td>
                      <td className="px-4 py-3.5 text-right font-black text-slate-900 text-sm">
                        {amount.toLocaleString('fr-FR')} {currency}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* Total & Official Stamp */}
              <div className="flex items-center justify-between pt-2">
                {/* Official PAID Stamp */}
                <div className="border-2 border-emerald-600 text-emerald-700 bg-emerald-50 px-5 py-3 rounded-2xl flex items-center gap-3 transform -rotate-2 shadow-xs">
                  <CheckCircle2 className="w-8 h-8 text-emerald-600 shrink-0" />
                  <div>
                    <span className="text-base font-black uppercase tracking-wider block leading-tight">
                      PAYÉ EN TOTALITÉ
                    </span>
                    <span className="text-[10px] font-bold text-emerald-800 uppercase block">
                      Encaissement Validé & Conforme
                    </span>
                  </div>
                </div>

                {/* Total Box */}
                <div className="text-right bg-slate-900 text-white p-4 rounded-2xl min-w-[220px]">
                  <span className="text-[10px] uppercase text-slate-400 font-bold block">
                    TOTAL NET ACQUITTÉ
                  </span>
                  <span className="text-xl font-black text-emerald-400 font-mono">
                    {amount.toLocaleString('fr-FR')} {currency}
                  </span>
                </div>
              </div>

              {/* Footer Note & Signatures */}
              <div className="pt-6 border-t border-slate-200 flex items-end justify-between text-[11px] text-slate-500">
                <div className="max-w-md space-y-1">
                  <p className="font-bold text-slate-700">Conditions & Mentions :</p>
                  <p className="text-[10px] text-slate-500 leading-normal">
                    Ce reçu atteste du règlement intégral du montant ci-dessus. Document généré automatiquement et faisant foi de quittance d'achat.
                  </p>
                </div>

                <div className="text-center space-y-8">
                  <span className="font-bold text-slate-700 text-[10px] uppercase block">Cachet & Signature Émetteur</span>
                  <div className="border-b border-dashed border-slate-400 w-36 mx-auto"></div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Action Footer */}
        <div className="bg-slate-100 p-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2">
            {onAddTransaction && (
              <button
                type="button"
                onClick={handleRecordInJournal}
                className={`px-4 py-2.5 rounded-xl font-bold text-xs flex items-center gap-2 transition-all cursor-pointer ${
                  addedToJournal
                    ? 'bg-emerald-600 text-white'
                    : 'bg-slate-800 hover:bg-slate-700 text-slate-100'
                }`}
              >
                {addedToJournal ? (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-emerald-300" />
                    Inscrit au Journal !
                  </>
                ) : (
                  <>
                    <Plus className="w-4 h-4 text-emerald-400" />
                    Enregistrer au Journal de Caisse
                  </>
                )}
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleShareWhatsApp}
              className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl text-xs flex items-center gap-2 shadow-sm transition-all cursor-pointer"
            >
              <Send className="w-4 h-4" />
              Envoyer sur WhatsApp Client
            </button>

            <button
              type="button"
              onClick={handlePrint}
              className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl text-xs flex items-center gap-2 shadow-md transition-all cursor-pointer"
            >
              <Printer className="w-4 h-4 text-emerald-400" />
              Imprimer / Enregistrer PDF
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
