import type { OrderFilters as Filters } from "../../types";

export const DEFAULT_FILTERS: Filters = {
  searchQuery: "",
  dateFrom: "",
  dateTo: "",
  paymentStatus: "",
  workStatus: "",
  customerType: "",
  sortBy: "od",
  sortDirection: -1,
};