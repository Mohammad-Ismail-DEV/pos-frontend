import { axiosGet } from "../axios/axios";

export const fetchSuppliers = () => axiosGet({ url: "/suppliers" });
