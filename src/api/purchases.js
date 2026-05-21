import { axiosGet, axiosPost, axiosPatch } from "../axios/axios";

export const fetchPurchases = ({ from, to, limit, offset } = {}) =>
  axiosGet({ url: "/purchases", params: { from, to, limit, offset } });

export const createPurchase = (data) =>
  axiosPost({ url: "/purchases", params: data });

export const revertPurchase = (id) =>
  axiosPatch({ url: `/purchases/${id}/revert`, params: {} });
