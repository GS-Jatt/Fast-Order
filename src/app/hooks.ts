import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "./store";

/** `useDispatch` that accepts thunks such as `signOut()`. */
export const useAppDispatch = useDispatch.withTypes<AppDispatch>();
export const useAppSelector = useSelector.withTypes<RootState>();
