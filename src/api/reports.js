import { axiosGet } from "../axios/axios";

export const fetchDailyReport = (date) =>
  axiosGet({ url: "/reports/daily", params: { date } });
