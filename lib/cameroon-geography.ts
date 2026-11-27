/**
 * ERNEXIA Cameroon Geography Reference Data
 * Cameroon-wide coverage from day one across all 10 regions.
 *
 * NOTE: As per SRS 8.2 & 8.3, this reference dataset provides autocomplete and quality
 * suggestions. It is NEVER an access gate or permission whitelist.
 * Any business from any town or locality in Cameroon can register and be discovered.
 */

export interface CameroonCity {
  name: string;
  region: string;
  division?: string;
  isMajorHub?: boolean;
}

export const CAMEROON_REGIONS = [
  'Centre',
  'Littoral',
  'Ouest',
  'Sud-Ouest',
  'Nord-Ouest',
  'Adamaoua',
  'Nord',
  'Extrême-Nord',
  'Est',
  'Sud',
] as const;

export const CAMEROON_CITIES: CameroonCity[] = [
  // Littoral
  { name: 'Douala', region: 'Littoral', division: 'Wouri', isMajorHub: true },
  { name: 'Edéa', region: 'Littoral', division: 'Sanaga-Maritime' },
  { name: 'Nkongsamba', region: 'Littoral', division: 'Moungo' },
  { name: 'Loum', region: 'Littoral', division: 'Moungo' },
  { name: 'Manjo', region: 'Littoral', division: 'Moungo' },
  { name: 'Mbanga', region: 'Littoral', division: 'Moungo' },

  // Centre
  { name: 'Yaoundé', region: 'Centre', division: 'Mfoundi', isMajorHub: true },
  { name: 'Mbalmayo', region: 'Centre', division: 'Nyong-et-So' },
  { name: 'Bafia', region: 'Centre', division: 'Mbam-et-Inoubou' },
  { name: 'Obala', region: 'Centre', division: 'Lekié' },
  { name: 'Mbandjock', region: 'Centre', division: 'Haute-Sanaga' },
  { name: 'Nkoteng', region: 'Centre', division: 'Haute-Sanaga' },
  { name: 'Akonolinga', region: 'Centre', division: 'Nyong-et-Mfoumou' },

  // Ouest (West)
  { name: 'Bafoussam', region: 'Ouest', division: 'Mifi', isMajorHub: true },
  { name: 'Dschang', region: 'Ouest', division: 'Menoua' },
  { name: 'Foumban', region: 'Ouest', division: 'Noun' },
  { name: 'Foumbot', region: 'Ouest', division: 'Noun' },
  { name: 'Bafang', region: 'Ouest', division: 'Haut-Nkam' },
  { name: 'Bangangté', region: 'Ouest', division: 'Ndé' },
  { name: 'Mbouda', region: 'Ouest', division: 'Bamboutos' },

  // Sud-Ouest (South-West)
  { name: 'Buea', region: 'Sud-Ouest', division: 'Fako', isMajorHub: true },
  { name: 'Limbe', region: 'Sud-Ouest', division: 'Fako', isMajorHub: true },
  { name: 'Kumba', region: 'Sud-Ouest', division: 'Meme' },
  { name: 'Tiko', region: 'Sud-Ouest', division: 'Fako' },
  { name: 'Mutengene', region: 'Sud-Ouest', division: 'Fako' },
  { name: 'Mamfe', region: 'Sud-Ouest', division: 'Manyu' },

  // Nord-Ouest (North-West)
  { name: 'Bamenda', region: 'Nord-Ouest', division: 'Mezam', isMajorHub: true },
  { name: 'Kumbo', region: 'Nord-Ouest', division: 'Bui' },
  { name: 'Wum', region: 'Nord-Ouest', division: 'Menchum' },
  { name: 'Ndop', region: 'Nord-Ouest', division: 'Ngo-Ketunjia' },

  // Nord (North)
  { name: 'Garoua', region: 'Nord', division: 'Bénoué', isMajorHub: true },
  { name: 'Guider', region: 'Nord', division: 'Mayo-Louti' },
  { name: 'Figuil', region: 'Nord', division: 'Mayo-Louti' },

  // Extrême-Nord (Far North)
  { name: 'Maroua', region: 'Extrême-Nord', division: 'Diamaré', isMajorHub: true },
  { name: 'Kousséri', region: 'Extrême-Nord', division: 'Logone-et-Chari' },
  { name: 'Mora', region: 'Extrême-Nord', division: 'Mayo-Sava' },
  { name: 'Yagoua', region: 'Extrême-Nord', division: 'Mayo-Danay' },
  { name: 'Mokolo', region: 'Extrême-Nord', division: 'Mayo-Tsanaga' },

  // Adamaoua
  { name: 'Ngaoundéré', region: 'Adamaoua', division: 'Vina', isMajorHub: true },
  { name: 'Meiganga', region: 'Adamaoua', division: 'Mbéré' },
  { name: 'Tibati', region: 'Adamaoua', division: 'Djerem' },

  // Sud (South)
  { name: 'Kribi', region: 'Sud', division: 'Océan', isMajorHub: true },
  { name: 'Ebolowa', region: 'Sud', division: 'Mvila', isMajorHub: true },
  { name: 'Sangmélima', region: 'Sud', division: 'Dja-et-Lobo' },
  { name: 'Ambam', region: 'Sud', division: 'Vallée-du-Ntem' },

  // Est (East)
  { name: 'Bertoua', region: 'Est', division: 'Lom-et-Djérem', isMajorHub: true },
  { name: 'Batouri', region: 'Est', division: 'Kadey' },
  { name: 'Abong-Mbang', region: 'Est', division: 'Haut-Nyong' },
  { name: 'Yokadouma', region: 'Est', division: 'Boumba-et-Ngoko' },
];
