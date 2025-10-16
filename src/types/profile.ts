export interface Profile {
  id: string;
  name: string;
  birthDate: string;
  birthTime: string;
  birthLocation: string;
  latitude: number;
  longitude: number;
  timezone: string;
  zodiacSign?: string;
  createdAt: string;
  updatedAt: string;
}

export interface BirthData {
  name: string;
  date: string;
  time: string;
  location: string;
  latitude: number;
  longitude: number;
  timezone: string;
}

export interface CreateProfileRequest {
  name: string;
  birthDate: string;
  birthTime: string;
  birthLocation: string;
  latitude: number;
  longitude: number;
  timezone: string;
}

export interface UpdateProfileRequest extends Partial<CreateProfileRequest> {
  id: string;
}