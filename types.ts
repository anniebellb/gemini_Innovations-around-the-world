
export interface Innovation {
  headline: string;
  location: string;
  year: string;
  inventedBy: string;
  category: string;
  story: string;
  impact: string;
  funFact: string;
  relatedInnovations: string[];
  sourceUrl: string;
}

export interface InnovationResult {
  country: string;
  century: string;
  innovations: Innovation[];
}

export interface Coordinates {
  lat: number;
  lng: number;
}
