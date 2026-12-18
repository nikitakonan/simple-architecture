// The server owns the API contract; the app imports its types from here.
export type {
  ActivitySummary,
  AnalyticsEvent,
  AnalyticsHistory,
  AnalyticsUser,
  AnalyticsUsers,
  ApiError,
  AuthSession,
  Channel,
  EventsBatch,
  EventValue,
  Favorites,
  FeatureFlags,
  GenreOption,
  LoginRequest,
  RecordedEvent,
  Seat,
  Seats,
  Show,
  ShowImage,
  ShowsPage,
  Showtime,
  Showtimes,
  Theater,
  Theaters,
  Ticket,
  TicketOrder,
  Tickets,
  User,
} from '../../server/src/contract'

/** What the app asks the API for: `GET /shows?q=&genre=&page=`. */
export type ShowsPageRequest = {
  query: string
  genre: string | null
  page: number
}
