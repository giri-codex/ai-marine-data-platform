export interface CoastalLocation {
  id: string;
  name: string;
  lat: number;
  lng: number;
  region: string;
  description: string;
}

export const COASTAL_LOCATIONS: CoastalLocation[] = [
  {
    id: "mumbai",
    name: "Mumbai",
    lat: 19.076,
    lng: 72.877,
    region: "Maharashtra",
    description: "Major port city on the Arabian Sea"
  },
  {
    id: "goa",
    name: "Goa",
    lat: 15.299,
    lng: 73.824,
    region: "Goa",
    description: "Coastal state known for beaches and marine biodiversity"
  },
  {
    id: "kochi",
    name: "Kochi",
    lat: 9.931,
    lng: 76.267,
    region: "Kerala",
    description: "Historic port city on the Malabar Coast"
  },
  {
    id: "chennai",
    name: "Chennai",
    lat: 13.082,
    lng: 80.270,
    region: "Tamil Nadu",
    description: "Major city on the Bay of Bengal"
  },
  {
    id: "vizag",
    name: "Visakhapatnam",
    lat: 17.686,
    lng: 83.218,
    region: "Andhra Pradesh",
    description: "Port city and naval base on the east coast"
  },
  {
    id: "mangalore",
    name: "Mangalore",
    lat: 12.914,
    lng: 74.856,
    region: "Karnataka",
    description: "Coastal city between Western Ghats and Arabian Sea"
  }
];

export const getLocationById = (id: string): CoastalLocation | undefined => {
  return COASTAL_LOCATIONS.find(loc => loc.id === id);
};
