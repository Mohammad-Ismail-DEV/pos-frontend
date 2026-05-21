import { axiosGet, axiosPost, axiosPatch, axiosDelete } from "../axios/axios";

export const fetchProducts = () => axiosGet({ url: "/products" });

export const createProduct = (data) =>
  axiosPost({ url: "/products", params: data });

export const updateProduct = (id, data) =>
  axiosPatch({ url: `/products/${id}`, params: data });

export const deleteProduct = (id) =>
  axiosDelete({ url: `/products/${id}`, params: {} });
