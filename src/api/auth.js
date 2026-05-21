import { axiosPost } from "../axios/axios";

export const loginUser = ({ username, password }) =>
  axiosPost({ url: "/auth/login", params: { username, password } });

export const registerUser = ({ username, password, display_name, role }) =>
  axiosPost({ url: "/auth/register", params: { username, password, display_name, role } });
