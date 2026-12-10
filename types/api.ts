export type UserRole = "student" | "admin";

export interface UserProfile {
  id: string;
  nombre: string;
  email: string;
  role: UserRole;
  carrera?: string;
  universidad?: string;
  bio?: string;
  fechaRegistro?: string;
  stats?: {
    reviewsCount: number;
    favoritesCount: number;
  };
}

export interface AuthResponse {
  access_token: string;
  user: UserProfile;
}

export interface RegisterResponse {
  access_token: string | null;
  user: UserProfile;
  confirmationRequired?: boolean;
  message?: string;
}

export interface DocenteEtiquetas {
  puntual: number;
  estricto: number;
  motivador: number;
}

export interface Docente {
  _id: string;
  nombre: string;
  foto?: string;
  carrera: string;
  nivel: string;
  universidades: string[];
  cursos: string[];
  enlaces: string[];
  biografia?: string;
  etiquetas: DocenteEtiquetas;
  ratingPromedio: number;
  totalReviews: number;
  positivosTotal: number;
  negativosTotal: number;
  createdBy?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface PaginatedDocentes {
  items: Docente[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  filters: {
    carreras: string[];
    niveles: string[];
    universidades: string[];
    cursos?: string[];
  };
}

export interface DocentesStats {
  summary: {
    totalDocentes: number;
    totalReviews: number;
    totalUsers: number;
    totalFavorites: number;
    averageRating: number;
  };
  byCarrera: Array<{
    carrera: string;
    count: number;
    avgRating: number;
  }>;
  byNivel: Array<{
    nivel: string;
    count: number;
  }>;
  ratingDistribution: Array<{
    rating: number;
    label: string;
    count: number;
  }>;
  reviewsTimeline: Array<{
    period: string;
    count: number;
    avgRating: number;
  }>;
  topDocentes: Array<{
    _id: string;
    nombre: string;
    carrera: string;
    nivel: string;
    ratingPromedio: number;
    totalReviews: number;
    etiquetas: DocenteEtiquetas;
    foto?: string;
  }>;
}

export interface ReviewAuthor {
  _id: string;
  nombre: string;
  carrera?: string;
}

export interface ReviewDocenteSummary {
  _id: string;
  nombre: string;
  carrera: string;
  nivel: string;
  foto?: string;
  ratingPromedio?: number;
}

export interface ReviewItem {
  _id: string;
  userId: string | ReviewAuthor;
  docenteId: string | ReviewDocenteSummary;
  comentario: string;
  rating: number;
  curso?: string;
  positivo: number;
  negativo: number;
  etiquetas: {
    puntual: boolean;
    estricto: boolean;
    motivador: boolean;
  };
  createdAt: string;
  updatedAt: string;
}

export interface FavoriteItem {
  _id: string;
  userId: string;
  docenteId: Docente;
  createdAt: string;
}
