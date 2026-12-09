export const API_URL = 'https://challenge.outsera.tech/api/movies';

export interface Movie {
  id: number;
  year: number;
  title: string;
  studios: string[];
  producers: string[];
  winner: boolean;
}

export interface MoviesPage {
  content: Movie[];
  totalPages: number;
  totalElements: number;
  number: number;
  size: number;
}

export interface YearWinnerCount {
  year: number;
  winnerCount: number;
}

export interface StudioWinCount {
  name: string;
  winCount: number;
}

export interface ProducerInterval {
  producer: string;
  interval: number;
  previousWin: number;
  followingWin: number;
}

export interface ProducerIntervals {
  min: ProducerInterval[];
  max: ProducerInterval[];
}

export interface MoviesQuery {
  page: number;
  size: number;
  year?: number;
  winner?: boolean;
}

async function getJson<T>(url: string): Promise<T> {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Request failed with status ${response.status}`);
  }
  return response.json() as Promise<T>;
}

export async function fetchYearsWithMultipleWinners(): Promise<YearWinnerCount[]> {
  const data = await getJson<{ years: YearWinnerCount[] }>(`${API_URL}/yearsWithMultipleWinners`);
  return data.years;
}

export async function fetchStudiosWithWinCount(): Promise<StudioWinCount[]> {
  const data = await getJson<{ studios: StudioWinCount[] }>(`${API_URL}/studiosWithWinCount`);
  return data.studios;
}

export function fetchProducerIntervals(): Promise<ProducerIntervals> {
  return getJson<ProducerIntervals>(`${API_URL}/maxMinWinIntervalForProducers`);
}

export function fetchWinnersByYear(year: number): Promise<Movie[]> {
  return getJson<Movie[]>(`${API_URL}/winnersByYear?year=${year}`);
}

export function fetchMovies({ page, size, year, winner }: MoviesQuery): Promise<MoviesPage> {
  const params = new URLSearchParams({ page: String(page), size: String(size) });
  if (year !== undefined) params.set('year', String(year));
  if (winner !== undefined) params.set('winner', String(winner));
  return getJson<MoviesPage>(`${API_URL}?${params}`);
}
