import { useEffect, useState } from "react";
import {
  Link,
  Navigate,
  useLocation,
  useNavigate,
  useSearchParams,
} from "react-router";
import {
  Alert,
  Button,
  IconButton,
  InputAdornment,
  TextField,
} from "@mui/material";
import { Brand } from "../../shared/Brand";
import { ThemeButton } from "../../shared/ThemeButton";
import { Icon } from "../../shared/Icon";
import { post } from "../../shared/api";
import { authLink, safeReturnPath } from "../../shared/navigation";
import { useSession } from "../../app/Session";
import type { User } from "../../shared/types";
import { Loading } from "../../shared/ui";

export default function AuthPage() {
  const { pathname } = useLocation();
  const register = pathname === "/register";
  const [params] = useSearchParams();
  const next = safeReturnPath(params.get("next"));
  const navigate = useNavigate();
  const { user, setUser, ensureUser, loading } = useSession();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [visible, setVisible] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    setError("");
    setPassword("");
    setVisible(false);
    document.title =
      (register ? "Akkaunt yaratish" : "Akkauntga kirish") + " — Rokirovka";
    window.scrollTo(0, 0);
  }, [register]);
  if (!loading && user && !user.is_guest) return <Navigate to={next} replace />;
  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      const data = await post<{ user: User }>(
        register ? "/auth/register/" : "/auth/login/",
        { name, email, password },
      );
      setUser(data.user);
      navigate(next, { replace: true });
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };
  const guest = async () => {
    setBusy(true);
    setError("");
    try {
      await ensureUser();
      navigate(next, { replace: true });
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="auth-page">
      <header className="auth-header">
        <Brand />
        <div>
          <Link className="auth-home-link" to="/">
            <Icon name="ArrowLeft" size={16} />
            Bosh sahifa
          </Link>
          <ThemeButton />
        </div>
      </header>
      <main className="auth-main" id="main">
        <section className="auth-story" aria-label="Rokirovka bilan o‘rganish">
          <div className="auth-story-top">
            <span className="auth-edition">Rokirovka profili</span>
          </div>
          <h2>
            Darslar va natijalar
            <br />
            <span>profilingizda.</span>
          </h2>
          <p>
            Mehmon natijalari akkaunt yaratganda saqlanadi. Email orqali boshqa
            qurilmadan ham kirishingiz mumkin.
          </p>
          <ul className="auth-benefits">
            <li>
              <Icon name="GraduationCap" size={21} />
              <span>Tugallangan darslar va takrorlashlar</span>
            </li>
            <li>
              <Icon name="Bookmark" size={21} />
              <span>Saqlangan kitob va qo‘llanmalar</span>
            </li>
            <li>
              <Icon name="BarChart3" size={21} />
              <span>Puzzle natijalari va partiyalar tarixi</span>
            </li>
          </ul>
        </section>
        <section className="auth-form-section">
          {loading ? (
            <Loading count={1} />
          ) : (
            <div className="auth-form-card">
              <span className="auth-form-icon">
                <Icon name={register ? "UserPlus" : "LogIn"} size={24} />
              </span>
              <h1>{register ? "Akkaunt yaratish" : "Akkauntga kirish"}</h1>
              <p>
                {register
                  ? "Darslar va mashq natijalarini saqlang."
                  : "Email va parolingizni kiriting."}
              </p>
              {user?.is_guest && register && (
                <Alert
                  severity="success"
                  icon={<Icon name="CheckCircle2" size={19} />}
                >
                  Mehmon profilingizdagi progress saqlanadi.
                </Alert>
              )}
              <form
                onSubmit={submit}
                className="auth-form"
                aria-label={register ? "Ro‘yxatdan o‘tish" : "Akkauntga kirish"}
              >
                {register && (
                  <TextField
                    label="Ismingiz"
                    autoComplete="name"
                    autoFocus
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    inputProps={{ minLength: 2, maxLength: 80 }}
                    slotProps={{
                      input: {
                        startAdornment: (
                          <InputAdornment position="start">
                            <Icon name="UserRound" size={18} />
                          </InputAdornment>
                        ),
                      },
                    }}
                  />
                )}
                <TextField
                  label="Email"
                  type="email"
                  autoComplete="email"
                  inputProps={{ autoCapitalize: "none", spellCheck: false }}
                  autoFocus={!register}
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  slotProps={{
                    input: {
                      startAdornment: (
                        <InputAdornment position="start">
                          <Icon name="Mail" size={18} />
                        </InputAdornment>
                      ),
                    },
                  }}
                />
                <TextField
                  label="Parol"
                  type={visible ? "text" : "password"}
                  autoComplete={register ? "new-password" : "current-password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  inputProps={{ minLength: register ? 8 : 1 }}
                  helperText={
                    register
                      ? "Kamida 8 belgi. Harf va raqamlarni birlashtiring."
                      : undefined
                  }
                  slotProps={{
                    input: {
                      startAdornment: (
                        <InputAdornment position="start">
                          <Icon name="LockKeyhole" size={18} />
                        </InputAdornment>
                      ),
                      endAdornment: (
                        <InputAdornment position="end">
                          <IconButton
                            type="button"
                            aria-label={
                              visible
                                ? "Parolni yashirish"
                                : "Parolni ko‘rsatish"
                            }
                            onClick={() => setVisible((v) => !v)}
                            aria-pressed={visible}
                            edge="end"
                          >
                            <Icon name={visible ? "EyeOff" : "Eye"} size={18} />
                          </IconButton>
                        </InputAdornment>
                      ),
                    },
                  }}
                />
                {error && (
                  <Alert severity="error" role="alert">
                    {error}
                  </Alert>
                )}
                <Button
                  variant="contained"
                  size="large"
                  type="submit"
                  disabled={busy}
                  fullWidth
                >
                  {busy
                    ? "Kutilmoqda…"
                    : register
                      ? "Akkaunt yaratish"
                      : "Kirish"}
                  <Icon name="ArrowRight" size={18} />
                </Button>
              </form>
              <p className="auth-switch">
                {register ? "Akkauntingiz bormi?" : "Akkauntingiz yo‘qmi?"}{" "}
                <Link to={authLink(register ? "login" : "register", next)}>
                  {register ? "Kirish" : "Ro‘yxatdan o‘tish"}
                  <Icon name="ArrowUpRight" size={14} />
                </Link>
              </p>
              <div className="auth-divider">
                <span>yoki</span>
              </div>
              <Button
                fullWidth
                variant="contained"
                className="rk-auth-tg-btn"
                component="a"
                href="https://t.me/RokirovkaUzBot?start=login"
                target="_blank"
                rel="noopener noreferrer"
                sx={{ mb: 1.25 }}
              >
                <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">
                  <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z" />
                </svg>
                Telegram orqali kirish
              </Button>
              <Button
                fullWidth
                variant="outlined"
                onClick={guest}
                disabled={busy}
              >
                <Icon name="Compass" size={18} />
                Mehmon sifatida davom etish
              </Button>
            </div>
          )}
        </section>
      </main>
      <footer className="auth-footer">
        <span>© {new Date().getFullYear()} Rokirovka</span>
        <Link to="/learn">
          Avval darslarni ko‘rish
          <Icon name="ArrowUpRight" size={14} />
        </Link>
      </footer>
    </div>
  );
}
