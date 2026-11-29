import { useDispatch } from "react-redux";
import {
  loginUser,
  registerUser,
  getMe,
  logout,
  redirectToGoogleAuth,
} from "../services/auth.api";
import { setUser, setLoading, setError } from "../auth.slice";
import { toast } from "react-toastify";
import { getErrorMessage } from "../../shared/utils/getErrorMessage";

export const useAuth = () => {
  const dispatch = useDispatch();

  const handleRegister = async ({ email, username, password }) => {
    try {
      dispatch(setLoading(true));
      const data = await registerUser({ email, username, password });
      const msg = "Registration successful. Please log in.";
      toast.success(msg, {
        toastId: msg,
        role: "status",
        autoClose: 3000,
      });
      return data;
    } catch (error) {
      const errorMessage = getErrorMessage(error, "Registration failed.");
      toast.error(errorMessage, {
        toastId: errorMessage,
        role: "alert",
        autoClose: 5000,
      });
      return null;
    } finally {
      dispatch(setLoading(false));
    }
  };

  const handleLogin = async ({ email, password }) => {
    try {
      dispatch(setLoading(true));
      const data = await loginUser({ email, password });
      dispatch(setUser(data.user));
      const msg = "Login successfully";
      toast.success(msg, {
        toastId: msg,
        role: "status",
        autoClose: 3000,
      });
    } catch (error) {
      const errorMessage = getErrorMessage(error, "Login failed.");
      toast.error(errorMessage, {
        toastId: errorMessage,
        role: "alert",
        autoClose: 5000,
      });

      throw error;
    } finally {
      dispatch(setLoading(false));
    }
  };

  const handleGetMe = async () => {
    try {
      dispatch(setLoading(true));
      const data = await getMe();
      dispatch(setUser(data.user));
    } catch (error) {
      if (error?.response?.status !== 401) {
        const errorMessage = getErrorMessage(
          error,
          "Could not verify session.",
        );
        toast.error(errorMessage, {
          toastId: errorMessage,
          role: "alert",
          autoClose: 5000,
        });
      }
    } finally {
      dispatch(setLoading(false));
    }
  };

  const handleLogout = async () => {
    try {
      dispatch(setLoading(true));
      await logout();
      dispatch(setUser(null));
      const msg = "Logout successfully";
      toast.success(msg, {
        toastId: msg,
        role: "status",
        autoClose: 3000,
      });
    } catch (error) {
      const errorMessage = getErrorMessage(error, "Logout failed.");
      dispatch(setError(errorMessage));
      toast.error(errorMessage, {
        toastId: errorMessage,
        role: "alert",
        autoClose: 5000,
      });
    } finally {
      dispatch(setLoading(false));
    }
  };

  const handleGoogleLogin = () => {
    redirectToGoogleAuth();
  };

  return {
    handleLogin,
    handleRegister,
    handleGetMe,
    handleLogout,
    handleGoogleLogin,
  };
};
