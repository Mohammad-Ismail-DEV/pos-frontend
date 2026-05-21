import { axiosGet, axiosPost, axiosPatch } from "../axios/axios";

export const fetchSales = ({ from, to, limit, offset } = {}) =>
  axiosGet({ url: "/sales", params: { from, to, limit, offset } });

export const createSale = ({ items, invoice_number }) =>
  axiosPost({ url: "/sales", params: { items, invoice_number } });

export const invalidateSale = (id) =>
  axiosPatch({ url: `/sales/${id}/invalidate`, params: {} });
