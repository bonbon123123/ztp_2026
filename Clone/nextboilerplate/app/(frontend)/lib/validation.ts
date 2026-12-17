// Walidacja formularzy logowania i rejestracji przed wysłaniem żądania (lab 4.3).
// Reguły i treści komunikatów są te same co na backendzie (lib/Service/authValidators.ts),
// a wyrażenia regularne i limity importujemy stamtąd, żeby obie strony nie rozjechały się.
// Backend nadal waliduje wszystko sam: to tylko szybka informacja dla użytkownika.
import {
  DIGIT_RE,
  EMAIL_RE,
  NAME_MAX_LENGTH,
  NAME_MIN_LENGTH,
  PASSWORD_MIN_LENGTH,
  SPECIAL_CHARACTER_RE,
  UPPERCASE_RE,
} from "../../../lib/Service/authValidators";

export type FieldErrors<K extends string> = Partial<Record<K, string>>;

export function emailError(email: string): string | undefined {
  const v = email.trim();
  if (!v) return "E-mail jest wymagany.";
  if (!EMAIL_RE.test(v) || v.length > 254) return "Wymagany poprawny adres e-mail.";
}

function nameError(value: string, label: string): string | undefined {
  const len = value.trim().length;
  if (len === 0) return `${label} jest wymagane.`;
  if (len < NAME_MIN_LENGTH || len > NAME_MAX_LENGTH) {
    return `${label} musi mieć od ${NAME_MIN_LENGTH} do ${NAME_MAX_LENGTH} znaków.`;
  }
}

/** Pierwsza niespełniona reguła hasła, w tej samej kolejności co na backendzie. */
export function passwordStrengthError(password: string): string | undefined {
  if (!password) return "Hasło jest wymagane.";
  if (password.length < PASSWORD_MIN_LENGTH) return `Hasło musi mieć co najmniej ${PASSWORD_MIN_LENGTH} znaków.`;
  if (!UPPERCASE_RE.test(password)) return "Hasło musi zawierać co najmniej jedną wielką literę.";
  if (!DIGIT_RE.test(password)) return "Hasło musi zawierać co najmniej jedną cyfrę.";
  if (!SPECIAL_CHARACTER_RE.test(password)) return "Hasło musi zawierać co najmniej jeden znak specjalny.";
}

export type LoginFields = "email" | "password";
export type LoginForm = Record<LoginFields, string>;

/** Logowanie: e-mail wymagany i poprawny, hasło wymagane (siłę sprawdza tylko rejestracja). */
export function validateLogin(form: LoginForm): FieldErrors<LoginFields> {
  const errors: FieldErrors<LoginFields> = {};
  const e = emailError(form.email);
  if (e) errors.email = e;
  if (!form.password) errors.password = "Hasło jest wymagane.";
  return errors;
}

export type RegisterFields = "first_name" | "last_name" | "email" | "password" | "confirm_password";
export type RegisterForm = Record<RegisterFields, string>;

export function validateRegister(form: RegisterForm): FieldErrors<RegisterFields> {
  const errors: FieldErrors<RegisterFields> = {};
  const first = nameError(form.first_name, "Imię");
  if (first) errors.first_name = first;
  const last = nameError(form.last_name, "Nazwisko");
  if (last) errors.last_name = last;
  const email = emailError(form.email);
  if (email) errors.email = email;
  const password = passwordStrengthError(form.password);
  if (password) errors.password = password;
  if (!form.confirm_password) errors.confirm_password = "Powtórz hasło.";
  else if (form.password !== form.confirm_password) {
    errors.confirm_password = "Hasło i potwierdzenie hasła muszą być takie same.";
  }
  return errors;
}

/** Fokus na pierwszym błędnym polu, w kolejności pól formularza. */
export function focusFirstInvalid<K extends string>(order: readonly K[], errors: FieldErrors<K>) {
  const first = order.find((k) => errors[k]);
  if (first) document.getElementById(first)?.focus();
}
