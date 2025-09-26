export interface KuriosesData {
  title: string;
  sections: {
    title: string;
    description?: string;
    items?: string[];
    laws?: {
      name: string;
      paragraph: string;
      clauses?: string[];
      rechtsprechung?: { jahr: number; gericht: string; urteil: string }[];
      anmerkung?: string;
    }[];
  }[];
}
