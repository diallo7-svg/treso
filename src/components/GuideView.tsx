import React, { useState } from 'react';
import {
  BookOpen,
  CheckSquare,
  Layers,
  Table,
  Calculator,
  ShieldCheck,
  Tag,
  Bell,
  Palette,
  FileSpreadsheet,
  CheckCircle2,
  Copy,
  ChevronRight,
  Globe,
  ExternalLink
} from 'lucide-react';

export const GuideView: React.FC = () => {
  const [activeSection, setActiveSection] = useState('concept');
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  const copyToClipboard = (text: string, index: number) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  const sections = [
    { id: 'concept', title: '1. Concept du Modèle', icon: BookOpen },
    { id: 'structure', title: '2. Structure des Onglets', icon: Layers },
    { id: 'columns', title: '3. Liste des Colonnes Exactes', icon: Table },
    { id: 'formulas', title: '4. Formules Utiles Excel/Sheets', icon: Calculator },
    { id: 'rules', title: '5. Règles de Gestion & Contrôle', icon: ShieldCheck },
    { id: 'categories', title: '6. Catégories Recommandées', icon: Tag },
    { id: 'alerts', title: '7. Alertes de Trésorerie', icon: Bell },
    { id: 'design', title: '8. Design & Mise en Forme', icon: Palette },
    { id: 'example', title: '9. Exemple de Saisie Pas à Pas', icon: FileSpreadsheet },
    { id: 'checklist', title: '10. Checklist Validation Terrain', icon: CheckSquare },
    { id: 'vercel', title: '11. Hébergement Automatique Vercel', icon: Globe }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
      {/* Sidebar Navigation */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs h-fit sticky top-24">
        <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3 px-2">
          Manuel & Guide Excel
        </h3>
        <nav className="space-y-1">
          {sections.map(sec => {
            const Icon = sec.icon;
            const isActive = activeSection === sec.id;
            return (
              <button
                key={sec.id}
                onClick={() => setActiveSection(sec.id)}
                className={`w-full text-left px-3 py-2.5 rounded-xl text-xs font-semibold flex items-center justify-between transition-all ${
                  isActive
                    ? 'bg-slate-900 text-white shadow-xs'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Icon className={`w-4 h-4 ${isActive ? 'text-emerald-400' : 'text-slate-500'}`} />
                  <span>{sec.title}</span>
                </div>
                <ChevronRight className={`w-3.5 h-3.5 ${isActive ? 'text-emerald-400' : 'text-slate-400'}`} />
              </button>
            );
          })}
        </nav>
      </div>

      {/* Main Content Area */}
      <div className="md:col-span-3 space-y-6">
        {/* 1. Concept */}
        {activeSection === 'concept' && (
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
            <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2 border-b pb-3">
              <BookOpen className="w-5 h-5 text-emerald-600" />
              1. Le Concept du Modèle de Trésorerie
            </h2>

            <div className="prose prose-slate max-w-none text-xs leading-relaxed space-y-3 text-slate-700">
              <p className="text-sm font-medium text-slate-800">
                Le modèle repose sur la distinction fondamentale entre la <strong>comptabilité d engagement</strong> (factures émises ou reçues) et la <strong>gestion de trésorerie sur flux réels (encaissements et décaissements)</strong>.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 my-4">
                <div className="p-4 bg-emerald-50 rounded-xl border border-emerald-200">
                  <h4 className="font-bold text-emerald-900 text-sm mb-1">Principes Clés de Simplicité</h4>
                  <ul className="list-disc pl-4 space-y-1 text-emerald-800">
                    <li><strong>Principe de Caisse / Banque / Mobile Money :</strong> Tout mouvement d argent réel est immédiatement affecté au compte concerné.</li>
                    <li><strong>Approche Multi-Comptes intégrée :</strong> Suivi simultané de la Caisse physique, du compte Banque et des wallets Mobile Money (Wave, Orange Money, MTN).</li>
                    <li><strong>Rapprochement Hebdomadaire :</strong> Vérification physique des soldes pour neutraliser les erreurs de saisie ou fuites d espèces.</li>
                  </ul>
                </div>

                <div className="p-4 bg-blue-50 rounded-xl border border-blue-200">
                  <h4 className="font-bold text-blue-900 text-sm mb-1">Avantages pour l Exploitation</h4>
                  <ul className="list-disc pl-4 space-y-1 text-blue-800">
                    <li><strong>Adoption Rapide (5 min/jour) :</strong> Une seule ligne à saisir par transaction.</li>
                    <li><strong>Visibilité Immédiate :</strong> Solde global disponible mis à jour en temps réel.</li>
                    <li><strong>Prévention des Décalages :</strong> Anticipation des salaires, loyers et taxes avant l échéance.</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 2. Structure des Onglets */}
        {activeSection === 'structure' && (
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
            <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2 border-b pb-3">
              <Layers className="w-5 h-5 text-emerald-600" />
              2. La Structure Pratique des 5 Onglets (Excel / Google Sheets)
            </h2>

            <div className="space-y-3 text-xs">
              <div className="p-3.5 bg-slate-900 text-white rounded-xl">
                <span className="font-extrabold text-emerald-400 text-sm">Onglet 1 : Dashboard (Tableau de Bord Synoptique)</span>
                <p className="text-slate-300 mt-1">Regroupe les cartes de liquidités (Total, Caisse, Banque, Mobile Money), le graphique d évolution et le résumé du résultat mensuel.</p>
              </div>

              <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl">
                <span className="font-extrabold text-slate-900 text-sm">Onglet 2 : Journal_Flux (Saisie Chronologique)</span>
                <p className="text-slate-600 mt-1">La table maîtresse où sont saisies toutes les entrées et sorties quotidiennes (dates, comptes, montants, catégories, justificatifs).</p>
              </div>

              <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl">
                <span className="font-extrabold text-slate-900 text-sm">Onglet 3 : Suivi_Comptes (Caisse, Banque & Mobile Money)</span>
                <p className="text-slate-600 mt-1">Tableau de synthèse calculant les soldes initiaux, entrées, sorties et soldes finaux par compte, avec la grille de rapprochement de caisse.</p>
              </div>

              <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl">
                <span className="font-extrabold text-slate-900 text-sm">Onglet 4 : Prévisionnel_30_60_90j (Échéancier)</span>
                <p className="text-slate-600 mt-1">Calendrier des créances à encaisser et dettes à payer pour simuler le solde de trésorerie futur à 30, 60 et 90 jours.</p>
              </div>

              <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl">
                <span className="font-extrabold text-slate-900 text-sm">Onglet 5 : Paramètres_Règles (Catégories & Seuils)</span>
                <p className="text-slate-600 mt-1">Table des catégories dépense/recette et définition des seuils minimaux de sécurité par compte.</p>
              </div>
            </div>
          </div>
        )}

        {/* 3. Liste des Colonnes Exactes */}
        {activeSection === 'columns' && (
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
            <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2 border-b pb-3">
              <Table className="w-5 h-5 text-emerald-600" />
              3. La Liste Exacte des Colonnes du Journal de Saisie
            </h2>

            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left border-collapse">
                <thead>
                  <tr className="bg-slate-900 text-white font-bold">
                    <th className="p-2.5">Col</th>
                    <th className="p-2.5">Nom de la Colonne</th>
                    <th className="p-2.5">Type de Donnée</th>
                    <th className="p-2.5">Exemple de Valeur</th>
                    <th className="p-2.5">Rôle & Utilité</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-slate-700">
                  <tr><td className="p-2 font-bold">A</td><td className="p-2 font-bold text-slate-900">ID_Transaction</td><td>Texte / Code</td><td>TX-2026-001</td><td>Identifiant unique de la transaction</td></tr>
                  <tr className="bg-slate-50"><td className="p-2 font-bold">B</td><td className="p-2 font-bold text-slate-900">Date_Opération</td><td>Date (JJ/MM/AAAA)</td><td>28/07/2026</td><td>Date d exécution du flux réels</td></tr>
                  <tr><td className="p-2 font-bold">C</td><td className="p-2 font-bold text-slate-900">Date_Échéance</td><td>Date (JJ/MM/AAAA)</td><td>10/08/2026</td><td>Date prévue d encaissement/décaissement</td></tr>
                  <tr className="bg-slate-50"><td className="p-2 font-bold">D</td><td className="p-2 font-bold text-slate-900">Compte_Source</td><td>Menu Déroulant</td><td>Wave Business / Caisse</td><td>Compte débité ou crédité</td></tr>
                  <tr><td className="p-2 font-bold">E</td><td className="p-2 font-bold text-slate-900">Type_Flux</td><td>Menu Déroulant</td><td>ENCAISSEMENT / DECAISSEMENT</td><td>Sens de la trésorerie</td></tr>
                  <tr className="bg-slate-50"><td className="p-2 font-bold">F</td><td className="p-2 font-bold text-slate-900">Catégorie</td><td>Menu Déroulant</td><td>Ventes / Salaires / Loyer</td><td>Classification budgétaire</td></tr>
                  <tr><td className="p-2 font-bold">G</td><td className="p-2 font-bold text-slate-900">Tiers_Partenaire</td><td>Texte Libre</td><td>Client SAFAR SA / Papeterie</td><td>Nom du client, fournisseur ou salarié</td></tr>
                  <tr className="bg-slate-50"><td className="p-2 font-bold">H</td><td className="p-2 font-bold text-slate-900">Libellé_Détaillé</td><td>Texte Libre</td><td>Acompte 50% contrat conseil</td><td>Description précise de la dépense/recette</td></tr>
                  <tr><td className="p-2 font-bold">I</td><td className="p-2 font-bold text-slate-900">Montant_Brut</td><td>Nombre (FCFA/EUR)</td><td>1 200 000</td><td>Montant nominal de l opération</td></tr>
                  <tr className="bg-slate-50"><td className="p-2 font-bold">J</td><td className="p-2 font-bold text-slate-900">Frais_Transaction</td><td>Nombre (FCFA)</td><td>12 000</td><td>Frais Mobile Money (1%) ou agios banque</td></tr>
                  <tr><td className="p-2 font-bold">K</td><td className="p-2 font-bold text-slate-900">Référence_Piece</td><td>Texte</td><td>WAVE-88201 / Reçu 042</td><td>N° reçu, facture ou ID de transfert</td></tr>
                  <tr className="bg-slate-50"><td className="p-2 font-bold">L</td><td className="p-2 font-bold text-slate-900">Justificatif_Joint</td><td>Bouléen (Oui/Non)</td><td>OUI / NON</td><td>Vérification présence pièce comptable</td></tr>
                  <tr><td className="p-2 font-bold">M</td><td className="p-2 font-bold text-slate-900">Statut</td><td>Menu Déroulant</td><td>REALISE / PREVU</td><td>Indique si le montant est déjà sur le compte</td></tr>
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* 4. Formules Utiles */}
        {activeSection === 'formulas' && (
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
            <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2 border-b pb-3">
              <Calculator className="w-5 h-5 text-emerald-600" />
              4. Les Formules Utiles Excel & Google Sheets
            </h2>

            <div className="space-y-4 text-xs">
              {/* Formula 1 */}
              <div className="p-4 bg-slate-900 text-slate-100 rounded-xl border border-slate-800">
                <div className="flex items-center justify-between font-bold text-emerald-400 mb-1">
                  <span>Calcul du Solde par Compte (SOMME.SI.ENS)</span>
                  <button onClick={() => copyToClipboard(`=Solde_Initial + SOMME.SI.ENS(Journal!I:I; Journal!D:D; "Wave Business"; Journal!E:E; "ENCAISSEMENT"; Journal!M:M; "REALISE") - SOMME.SI.ENS(Journal!I:I; Journal!D:D; "Wave Business"; Journal!E:E; "DECAISSEMENT"; Journal!M:M; "REALISE")`, 1)} className="text-[10px] bg-slate-800 hover:bg-slate-700 px-2 py-1 rounded text-slate-300 flex items-center gap-1">
                    <Copy className="w-3 h-3" /> {copiedIndex === 1 ? 'Copié !' : 'Copier'}
                  </button>
                </div>
                <code className="block bg-slate-950 p-2 rounded text-[11px] text-emerald-300 font-mono overflow-x-auto">
                  =Solde_Initial + SOMME.SI.ENS(Journal!I:I; Journal!D:D; "Wave Business"; Journal!E:E; "ENCAISSEMENT"; Journal!M:M; "REALISE") - SOMME.SI.ENS(Journal!I:I; Journal!D:D; "Wave Business"; Journal!E:E; "DECAISSEMENT"; Journal!M:M; "REALISE")
                </code>
              </div>

              {/* Formula 2 */}
              <div className="p-4 bg-slate-900 text-slate-100 rounded-xl border border-slate-800">
                <div className="flex items-center justify-between font-bold text-amber-400 mb-1">
                  <span>Alerte Solde Critique (SI)</span>
                  <button onClick={() => copyToClipboard(`=SI(Solde_Actuel < Seuil_Min; "⚠️ ALERTE SOLDE CRITIQUE"; "OK")`, 2)} className="text-[10px] bg-slate-800 hover:bg-slate-700 px-2 py-1 rounded text-slate-300 flex items-center gap-1">
                    <Copy className="w-3 h-3" /> {copiedIndex === 2 ? 'Copié !' : 'Copier'}
                  </button>
                </div>
                <code className="block bg-slate-950 p-2 rounded text-[11px] text-amber-300 font-mono overflow-x-auto">
                  =SI(Solde_Actuel &lt; Seuil_Min; "⚠️ ALERTE SOLDE CRITIQUE"; "OK")
                </code>
              </div>

              {/* Formula 3 */}
              <div className="p-4 bg-slate-900 text-slate-100 rounded-xl border border-slate-800">
                <div className="flex items-center justify-between font-bold text-blue-400 mb-1">
                  <span>Alerte Pièce Justificative Manquante</span>
                  <button onClick={() => copyToClipboard(`=SI(ET(E2="DECAISSEMENT"; M2="REALISE"; L2="NON"); "❌ PIECE MANQUANTE"; "CONFORME")`, 3)} className="text-[10px] bg-slate-800 hover:bg-slate-700 px-2 py-1 rounded text-slate-300 flex items-center gap-1">
                    <Copy className="w-3 h-3" /> {copiedIndex === 3 ? 'Copié !' : 'Copier'}
                  </button>
                </div>
                <code className="block bg-slate-950 p-2 rounded text-[11px] text-blue-300 font-mono overflow-x-auto">
                  =SI(ET(E2="DECAISSEMENT"; M2="REALISE"; L2="NON"); "❌ PIECE MANQUANTE"; "CONFORME")
                </code>
              </div>
            </div>
          </div>
        )}

        {/* 5. Règles de Gestion */}
        {activeSection === 'rules' && (
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
            <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2 border-b pb-3">
              <ShieldCheck className="w-5 h-5 text-emerald-600" />
              5. Les Règles de Gestion & de Contrôle
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
              <div className="p-4 bg-emerald-50 rounded-xl border border-emerald-200">
                <h4 className="font-bold text-emerald-900 mb-2">1. Gestion Caisse Espèces</h4>
                <ul className="space-y-1.5 text-emerald-800 list-disc pl-4">
                  <li>Fixer un plafond maximal de caisse (ex: 300 000 FCFA).</li>
                  <li>Dépôt bancaire/MM automatique dès que le plafond est dépassé.</li>
                  <li>Exiger un bon de caisse signé pour toute sortie.</li>
                </ul>
              </div>

              <div className="p-4 bg-amber-50 rounded-xl border border-amber-200">
                <h4 className="font-bold text-amber-900 mb-2">2. Gestion Mobile Money</h4>
                <ul className="space-y-1.5 text-amber-800 list-disc pl-4">
                  <li>Comptabiliser les frais d envoi/retrait séparément (1% Wave, OM).</li>
                  <li>Inscrire l ID de transaction unique dans la colonne Référence.</li>
                  <li>Effectuer une capture d écran de validation.</li>
                </ul>
              </div>

              <div className="p-4 bg-blue-50 rounded-xl border border-blue-200">
                <h4 className="font-bold text-blue-900 mb-2">3. Gestion Banques</h4>
                <ul className="space-y-1.5 text-blue-800 list-disc pl-4">
                  <li>Télécharger l extrait de compte chaque vendredi.</li>
                  <li>Rapprocher les chèques émis mais non encore débités.</li>
                  <li>Garder au moins 1 mois de charges fixes en réserve banque.</li>
                </ul>
              </div>
            </div>
          </div>
        )}

        {/* 10. Checklist Terrain */}
        {activeSection === 'checklist' && (
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
            <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2 border-b pb-3">
              <CheckSquare className="w-5 h-5 text-emerald-600" />
              10. Checklist de Validation Terrain (10 Points de Contrôle)
            </h2>

            <div className="space-y-2 text-xs">
              {[
                "1. Saisie quotidienne : Toutes les dépenses espèces de la journée sont saisies avant la fermeture.",
                "2. Comptage physique : Le billetage de la caisse correspond exactement au solde théorique calculé.",
                "3. Validation Mobile Money : Les soldes affichés sur les applications Wave et Orange Money concordent.",
                "4. Traçabilité des justificatifs : Chaque dépense > 5 000 FCFA possède une facture ou un reçu signé.",
                "5. Contrôle du plafond caisse : Les espèces en caisse ne dépassent pas le plafond fixé.",
                "6. Échéances clients : Relancer les factures dont la date d échéance est dépassée.",
                "7. Anticipation des salaires : Vérifier que la trésorerie disponible couvre les salaires du mois.",
                "8. Saisie des frais bancaires : Inscrire les agios et commissions mensuelles d extrait de compte.",
                "9. Rapprochement hebdo : Effectuer l arbitrage entre solde théorique et réel chaque vendredi.",
                "10. Validation direction : Faire signer la fiche de synthèse mensuelle par le gérant."
              ].map((item, idx) => (
                <div key={idx} className="p-3 bg-slate-50 rounded-xl border border-slate-200 font-semibold text-slate-800 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 11. Vercel Deployment Guide */}
        {activeSection === 'vercel' && (
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
            <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2 border-b pb-3">
              <Globe className="w-5 h-5 text-emerald-600" />
              11. Hébergement Automatique sur Vercel
            </h2>

            <div className="p-4 bg-slate-900 text-white rounded-xl space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-bold text-emerald-400 text-sm">Fichier vercel.json Déjà Configuré</span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-800">
                  Prêt pour Production
                </span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                Ce projet contient à sa racine le fichier de configuration officiel <code className="text-emerald-400 font-mono">vercel.json</code>. Il informe automatiquement les serveurs Vercel d exécuter le build Vite React et de router les requêtes SPA vers <code className="text-emerald-400 font-mono">index.html</code>.
              </p>
            </div>

            <div className="space-y-3 text-xs text-slate-700">
              <h3 className="font-bold text-slate-900 text-sm">Étapes simplifiées pour mettre votre application en ligne :</h3>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-1">
                  <div className="font-bold text-slate-900 text-xs">1. Exporter vers GitHub</div>
                  <p className="text-[11px] text-slate-600">Utilisez le menu Paramètres pour exporter ce projet vers votre compte GitHub.</p>
                </div>

                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-1">
                  <div className="font-bold text-slate-900 text-xs">2. Connecter Vercel</div>
                  <p className="text-[11px] text-slate-600">Connectez-vous sur <a href="https://vercel.com/new" target="_blank" rel="noreferrer" className="text-emerald-600 font-bold underline">Vercel.com</a> et importez le dépôt GitHub.</p>
                </div>

                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-1">
                  <div className="font-bold text-slate-900 text-xs">3. Déploiement en 1 Clic</div>
                  <p className="text-[11px] text-slate-600">Cliquez sur "Deploy". Votre URL publique sécurisée HTTPS sera générée automatiquement !</p>
                </div>
              </div>

              <div className="pt-2 flex items-center justify-end">
                <a
                  href="https://vercel.com/new"
                  target="_blank"
                  rel="noreferrer"
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl text-xs flex items-center gap-2 shadow-xs transition-all"
                >
                  Ouvrir Vercel et Déployer
                  <ExternalLink className="w-4 h-4" />
                </a>
              </div>
            </div>
          </div>
        )}

        {/* Other Sections Placeholder or Fallback */}
        {!['concept', 'structure', 'columns', 'formulas', 'rules', 'checklist', 'vercel'].includes(activeSection) && (
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs text-xs space-y-3">
            <h2 className="text-base font-bold text-slate-900">Module de documentation : {sections.find(s => s.id === activeSection)?.title}</h2>
            <p className="text-slate-600">
              Ce module est intégré et pré-configuré dans l application interactive ci-dessus. Vous pouvez tester directement l ajustement des catégories, le paramétrage des alertes et l exportation des rapports.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
