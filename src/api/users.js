import { axiosGet, axiosPatch } from "../axios/axios";

export const fetchUsers = () => axiosGet({ url: "/users" });

export const updateUserRole = (id, role) =>
  axiosPatch({ url: `/users/${id}`, params: { role } });

export const changeUserPassword = (id, password) =>
  axiosPatch({ url: `/users/${id}/password`, params: { password } });
