import { useState } from "react";
import {
  Alert,
  Button,
  Dialog,
  DialogContent,
  DialogTitle,
  IconButton,
  TextField,
} from "@mui/material";
import { post } from "../shared/api";
import { useSession } from "./Session";
import type { User } from "../shared/types";
import { Icon } from "../shared/Icon";

export function AuthDialog({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const { user, setUser } = useSession();
  const [mode, setMode] = useState<"register" | "login">("register");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const data = await post<{ user: User }>(`/auth/${mode}/`, {
        name,
        email,
        password,
      });
      setUser(data.user);
      setPassword("");
      onClose();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };
  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="xs">
      <DialogTitle>
        <div className="dialog-heading">
          <span>
            {mode === "register"
              ? "O‘sishingizni saqlang"
              : "Yana xush kelibsiz"}
          </span>
          <IconButton onClick={onClose} aria-label="Yopish">
            <Icon name="X" />
          </IconButton>
        </div>
      </DialogTitle>
      <DialogContent>
        <p className="muted">
          {user?.is_guest && mode === "register"
            ? "Mehmon profilingizdagi mashqlar va progress yangi akkauntda saqlanadi."
            : "Har kuni ozgina mashq. Har yurishda yangi bilim."}
        </p>
        <form className="form-stack" onSubmit={submit}>
          {mode === "register" && (
            <TextField
              label="Ismingiz"
              value={name}
              onChange={(e) => setName(e.target.value)}
              autoComplete="name"
              required
              inputProps={{ minLength: 2, maxLength: 80 }}
            />
          )}
          <TextField
            label="Email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            required
          />
          <TextField
            label="Parol"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete={
              mode === "register" ? "new-password" : "current-password"
            }
            required
            inputProps={{ minLength: mode === "register" ? 8 : 1 }}
          />
          {mode === "register" && (
            <small className="muted">
              Kamida 8 belgi. Keng tarqalgan va faqat raqamlardan iborat
              parollar qabul qilinmaydi.
            </small>
          )}
          {error && <Alert severity="error">{error}</Alert>}
          <Button
            type="submit"
            variant="contained"
            size="large"
            disabled={busy}
          >
            {busy
              ? "Kutilmoqda…"
              : mode === "register"
                ? "Akkaunt yaratish"
                : "Kirish"}
          </Button>
          <Button
            onClick={() => {
              setMode(mode === "register" ? "login" : "register");
              setError("");
            }}
          >
            {mode === "register"
              ? "Akkauntingiz bormi? Kirish"
              : "Yangi akkaunt yaratish"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
