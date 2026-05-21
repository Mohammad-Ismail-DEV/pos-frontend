import axios from "axios";
import { toast } from "react-toastify";
import { atomUser } from "../store/atoms";
import { useAtom } from "jotai";

axios.defaults.baseURL = `${process.env.REACT_APP_SERVER_URL}/api`;
axios.defaults.headers.post.Accept = "Application/json";
axios.defaults.headers.get.Accept = "Application/json";
axios.defaults.headers.patch.Accept = "Application/json";
axios.defaults.headers.delete.Accept = "Application/json";

axios.interceptors.response.use(
  (r) => {
    return r;
  },
  (e) => {
    if (e?.response?.data?.message) {
      if (e?.response?.status === 401) {
        const [user, setUser] = useAtom(atomUser);
        setUser(user, {});
      }
      toast(e?.response?.data?.message);
    }
    return Promise.reject(e);
  },
);
export const setBearerToken = (token) => {
  axios.defaults.headers.common = {
    Authorization: `Bearer ${token}`,
  };
};
export const axiosGet = async ({
  url,
  params = {},
  options = {},
  onDone,
  onError,
}) => {
  try {
    const r = await axios.get(url, { params, ...options });
    const data = params.paginate ? r?.data : r?.data?.data;
    onDone?.(data);
    return data;
  } catch (e) {
    console.error(e);
    onError?.(e);
  }
};
export const axiosPost = async ({ url, params = {}, onDone, onError }) => {
  try {
    const r = await axios.post(`${url}`, params);
    onDone?.(r?.data);
    return r?.data;
  } catch (e) {
    console.error(e);
    onError?.(e);
  }
};
export const axiosPatch = async ({ url, params = {}, onDone, onError }) => {
  try {
    const r = await axios.patch(url, params);
    onDone?.(r?.data);
    return r?.data;
  } catch (e) {
    console.error(e);
    onError?.(e);
  }
};
export const axiosDelete = async ({ url, params = {}, onDone, onError }) => {
  try {
    const r = await axios.delete(url, params);
    onDone?.(r);
    return r;
  } catch (e) {
    console.error(e);
    onError?.(e);
  }
};
