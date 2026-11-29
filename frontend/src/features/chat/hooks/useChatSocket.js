import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useLocation, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { setUser } from "../../auth/auth.slice";
import { getErrorMessage } from "../../shared/utils/getErrorMessage";
import {
  connectSocket,
  disconnectSocket,
  onChatCancelled,
  onChatDone,
  onChatError,
  onChatProgress,
  onChatToken,
  onConnect,
  onConnectError,
  onDisconnect,
} from "../services/chat.socket";
import {
  appendRunToken,
  finishRunCancelled,
  finishRunError,
  finishRunSuccess,
  resetChatState,
  setRunStage,
  setSocketStatus,
} from "../chat.slice";

export function useChatSocket() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const user = useSelector((state) => state.auth.user);

  useEffect(() => {
    if (!user) return undefined;

    const sock = connectSocket();

    // If the socket is already connected (e.g. the effect re-ran because
    // pathname changed while the socket stayed open), set status to
    // "connected" immediately — the "connect" event will not fire again
    // for an already-open connection.
    dispatch(setSocketStatus(sock.connected ? "connected" : "connecting"));

    const unsubs = [
      onConnect(() => {
        dispatch(setSocketStatus("connected"));
      }),
      onDisconnect(() => {
        dispatch(setSocketStatus("reconnecting"));
      }),
      onConnectError((err) => {
        const msg = err?.message || "";
        if (/unauth/i.test(msg)) {
          const errMsg = getErrorMessage(
            err,
            "Session expired. Please log in again.",
          );
          toast.error(errMsg, {
            toastId: errMsg,
            role: "alert",
            autoClose: 5000,
          });
          disconnectSocket();
          dispatch(resetChatState());
          dispatch(setUser(null));
          navigate("/login", { replace: true });
          return;
        }
        const errMsg = getErrorMessage(
          err,
          "Cannot reach the server. Check your connection.",
        );
        toast.error(errMsg, {
          toastId: errMsg,
          role: "alert",
          autoClose: 5000,
        });
        dispatch(setSocketStatus("reconnecting"));
      }),
      onChatProgress(({ stage }) => {
        if (stage) dispatch(setRunStage(stage));
      }),
      onChatToken(({ text }) => {
        if (typeof text === "string" && text.length > 0) {
          dispatch(appendRunToken(text));
        }
      }),
      onChatDone((payload) => {
        dispatch(finishRunSuccess(payload));
        const newId = payload?.chat?._id;
        if (newId && pathname === "/chat") {
          navigate(`/chat/${newId}`, { replace: true });
        }
      }),
      onChatError((payload) => {
        const errMsg = getErrorMessage(
          payload,
          "Something went wrong, please try again.",
        );
        toast.error(errMsg, {
          toastId: errMsg,
          role: "alert",
          autoClose: 5000,
        });
        dispatch(finishRunError(errMsg));
      }),
      onChatCancelled((payload) => {
        dispatch(finishRunCancelled(payload || {}));
        if (payload?.chatId && pathname === "/chat") {
          navigate(`/chat/${payload.chatId}`, { replace: true });
        }
      }),
    ];

    return () => {
      unsubs.forEach((unsub) => unsub());
    };
  }, [user, dispatch, navigate, pathname]);

  useEffect(() => {
    return () => {
      disconnectSocket();
      dispatch(setSocketStatus("disconnected"));
    };
  }, [dispatch]);
}
