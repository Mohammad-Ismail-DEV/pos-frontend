import { axiosGet, axiosPost, axiosPatch, axiosDelete } from "../axios/axios";

export const fetchRoles = () => axiosGet({ url: "/roles" });

export const createRole = ({ name, color, permissions }) =>
  axiosPost({ url: "/roles", params: { name, color, permissions } });

// dbId is the numeric primary key returned by the backend
export const updateRole = (dbId, { name, color, permissions }) =>
  axiosPatch({ url: `/roles/${dbId}`, params: { name, color, permissions } });

// axiosDelete passes params as Axios config — for a simple DELETE with no body,
// just call with empty params.
export const deleteRole = (dbId) =>
  axiosDelete({ url: `/roles/${dbId}`, params: {} });
