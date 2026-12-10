import { useEffect, useState, type FormEvent } from "react";
import { CheckCircle2, KeyRound, Loader2, Save, ShieldCheck, UserCog } from "lucide-react";
import { useProfile } from "../../context/ProfileContext";
import { api } from "../../lib/api";
import { ImageInput } from "../../components/common/ImageInput";
import { TagInput } from "../../components/common/TagInput";

export function SettingsAdminPage() {
  const { profile, setProfile, refreshProfile } = useProfile();

  const [ownerName, setOwnerName] = useState("Harib");
  const [siteTitle, setSiteTitle] = useState("Harib | Software Developer & Tech Blog");
  const [roleTitle, setRoleTitle] = useState("");
  const [availabilityBadge, setAvailabilityBadge] = useState("");
  const [bio, setBio] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [skills, setSkills] = useState<string[]>([]);
  const [location, setLocation] = useState("");
  const [githubUrl, setGithubUrl] = useState("");
  const [linkedinUrl, setLinkedinUrl] = useState("");
  const [contactEmail, setContactEmail] = useState("");

  const [savingProfile, setSavingProfile] = useState(false);
  const [profileMsg, setProfileMsg] = useState<string | null>(null);
  const [profileErr, setProfileErr] = useState<string | null>(null);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [savingPassword, setSavingPassword] = useState(false);
  const [passwordMsg, setPasswordMsg] = useState<string | null>(null);
  const [passwordErr, setPasswordErr] = useState<string | null>(null);

  useEffect(() => {
    if (!profile) return;
    setOwnerName(profile.owner_name);
    setSiteTitle(profile.site_title);
    setRoleTitle(profile.role_title);
    setAvailabilityBadge(profile.availability_badge);
    setBio(profile.bio);
    setAvatarUrl(profile.avatar_url);
    setSkills(profile.skills || []);
    setLocation(profile.location || "");
    setGithubUrl(profile.github_url || "");
    setLinkedinUrl(profile.linkedin_url || "");
    setContactEmail(profile.contact_email || "");
  }, [profile]);

  const handleSaveProfile = async (e: FormEvent) => {
    e.preventDefault();
    setProfileMsg(null);
    setProfileErr(null);
    setSavingProfile(true);
    try {
      const updated = await api.updateProfile({
        owner_name: ownerName.trim(),
        site_title: siteTitle.trim(),
        role_title: roleTitle.trim(),
        availability_badge: availabilityBadge.trim(),
        bio: bio.trim(),
        avatar_url: avatarUrl.trim() || "/uploads/harib-avatar.svg",
        skills,
        location: location.trim(),
        github_url: githubUrl.trim() || null,
        linkedin_url: linkedinUrl.trim() || null,
        contact_email: contactEmail.trim() || null,
      });
      setProfile(updated);
      document.title = updated.site_title;
      setProfileMsg(
        `Perfil y Landing Page actualizados. Estado static-sites-generator: ${updated.static_sync_status}`
      );
      await refreshProfile();
    } catch (err) {
      setProfileErr(err instanceof Error ? err.message : "Error al actualizar perfil.");
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async (e: FormEvent) => {
    e.preventDefault();
    setPasswordMsg(null);
    setPasswordErr(null);

    if (newPassword.length < 8) {
      setPasswordErr("La nueva contraseña debe tener al menos 8 caracteres.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordErr("La confirmación de contraseña no coincide.");
      return;
    }

    setSavingPassword(true);
    try {
      const res = await api.changePassword(currentPassword, newPassword);
      setPasswordMsg(res.message);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err) {
      setPasswordErr(err instanceof Error ? err.message : "No se pudo cambiar la contraseña.");
    } finally {
      setSavingPassword(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="border-b border-stone-300 pb-5 dark:border-stone-800">
        <p className="editorial-kicker">05 // Identidad &amp; Seguridad</p>
        <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-[#141413] dark:text-[#F5F5F4] sm:text-3xl">
          Configuración y Perfil de Landing Page
        </h1>
      </div>

      {/* Perfil Público */}
      <form onSubmit={handleSaveProfile} className="swiss-surface space-y-6 p-6 sm:p-8">
        <div className="flex items-center gap-3 border-b border-stone-200 pb-4 dark:border-stone-800">
          <UserCog className="h-5 w-5 text-[#EA580C] dark:text-[#FB923C]" />
          <div>
            <h2 className="font-display text-base font-bold text-[#141413] dark:text-[#F5F5F4]">
              Perfil Público &amp; Columna Editorial
            </h2>
            <p className="text-xs text-[#57534E] dark:text-[#A8A29E]">
              Edita tu foto de perfil, bio, título del blog y los lenguajes que dominas.
            </p>
          </div>
        </div>

        {profileMsg && (
          <div className="flex items-center gap-2 border border-[#EA580C]/40 bg-[#EA580C]/10 px-4 py-3 font-mono text-xs text-[#C2410C] dark:border-[#FB923C]/40 dark:text-[#FB923C]">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{profileMsg}</span>
          </div>
        )}

        {profileErr && (
          <div className="border border-red-500/40 bg-red-500/10 px-4 py-3 font-mono text-xs text-red-700 dark:text-red-400">
            {profileErr}
          </div>
        )}

        <ImageInput
          label="Foto de perfil de Harib (sube archivo local en /uploads o pega URL)"
          value={avatarUrl}
          onChange={setAvatarUrl}
          previewShape="square"
        />

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="space-y-1.5">
            <label className="block font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#57534E] dark:text-[#A8A29E]">
              Nombre del dueño *
            </label>
            <input
              type="text"
              required
              value={ownerName}
              onChange={(e) => setOwnerName(e.target.value)}
              className="input-field"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#57534E] dark:text-[#A8A29E]">
              Título del sitio / blog *
            </label>
            <input
              type="text"
              required
              value={siteTitle}
              onChange={(e) => setSiteTitle(e.target.value)}
              className="input-field"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#57534E] dark:text-[#A8A29E]">
              Rol profesional
            </label>
            <input
              type="text"
              value={roleTitle}
              onChange={(e) => setRoleTitle(e.target.value)}
              className="input-field"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#57534E] dark:text-[#A8A29E]">
              Estado de disponibilidad
            </label>
            <input
              type="text"
              value={availabilityBadge}
              onChange={(e) => setAvailabilityBadge(e.target.value)}
              placeholder="Disponible para proyectos"
              className="input-field"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="block font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#57534E] dark:text-[#A8A29E]">
            Descripción / Bio de la Landing Page *
          </label>
          <textarea
            rows={3}
            required
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            className="input-field"
          />
        </div>

        <TagInput
          label="Lenguajes y Tecnologías que Domina"
          values={skills}
          onChange={setSkills}
          placeholder="Añade un lenguaje o tecnología (ej. Go, Redis, Kubernetes) y presiona Enter..."
          helperText="Haz clic en la X para quitar cualquier elemento o añade nuevos al instante."
        />

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-1.5">
            <label className="block font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#57534E] dark:text-[#A8A29E]">
              Ubicación
            </label>
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="input-field"
            />
          </div>
          <div className="space-y-1.5">
            <label className="block font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#57534E] dark:text-[#A8A29E]">
              GitHub URL
            </label>
            <input
              type="url"
              value={githubUrl}
              onChange={(e) => setGithubUrl(e.target.value)}
              className="input-field font-mono text-xs"
            />
          </div>
          <div className="space-y-1.5">
            <label className="block font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#57534E] dark:text-[#A8A29E]">
              LinkedIn URL
            </label>
            <input
              type="url"
              value={linkedinUrl}
              onChange={(e) => setLinkedinUrl(e.target.value)}
              className="input-field font-mono text-xs"
            />
          </div>
          <div className="space-y-1.5">
            <label className="block font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#57534E] dark:text-[#A8A29E]">
              Correo de contacto
            </label>
            <input
              type="email"
              value={contactEmail}
              onChange={(e) => setContactEmail(e.target.value)}
              className="input-field font-mono text-xs"
            />
          </div>
        </div>

        <div className="flex justify-end border-t border-stone-200 pt-4 dark:border-stone-800">
          <button type="submit" disabled={savingProfile} className="btn-primary">
            {savingProfile ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Save className="h-3.5 w-3.5" />
            )}
            <span>Guardar Perfil y Sincronizar</span>
          </button>
        </div>
      </form>

      {/* Cambio de Contraseña */}
      <form onSubmit={handleChangePassword} className="swiss-surface space-y-5 p-6 sm:p-8">
        <div className="flex items-center gap-3 border-b border-stone-200 pb-4 dark:border-stone-800">
          <KeyRound className="h-5 w-5 text-[#EA580C] dark:text-[#FB923C]" />
          <div>
            <h2 className="font-display text-base font-bold text-[#141413] dark:text-[#F5F5F4]">
              Cambiar Contraseña de Administrador
            </h2>
            <p className="text-xs text-[#57534E] dark:text-[#A8A29E]">
              Valida tu contraseña actual antes de actualizar las credenciales de acceso.
            </p>
          </div>
        </div>

        {passwordMsg && (
          <div className="flex items-center gap-2 border border-[#EA580C]/40 bg-[#EA580C]/10 px-4 py-3 font-mono text-xs text-[#C2410C] dark:border-[#FB923C]/40 dark:text-[#FB923C]">
            <ShieldCheck className="h-4 w-4 shrink-0" />
            <span>{passwordMsg}</span>
          </div>
        )}

        {passwordErr && (
          <div className="border border-red-500/40 bg-red-500/10 px-4 py-3 font-mono text-xs text-red-700 dark:text-red-400">
            {passwordErr}
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="space-y-1.5">
            <label className="block font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#57534E] dark:text-[#A8A29E]">
              Contraseña actual *
            </label>
            <input
              type="password"
              required
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="input-field"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#57534E] dark:text-[#A8A29E]">
              Nueva contraseña *
            </label>
            <input
              type="password"
              required
              minLength={8}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Mínimo 8 caracteres"
              className="input-field"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#57534E] dark:text-[#A8A29E]">
              Confirmar nueva contraseña *
            </label>
            <input
              type="password"
              required
              minLength={8}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="input-field"
            />
          </div>
        </div>

        <div className="flex justify-end border-t border-stone-200 pt-4 dark:border-stone-800">
          <button type="submit" disabled={savingPassword} className="btn-secondary">
            {savingPassword ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin text-[#EA580C]" />
            ) : (
              <KeyRound className="h-3.5 w-3.5 text-[#EA580C] dark:text-[#FB923C]" />
            )}
            <span>Actualizar Contraseña</span>
          </button>
        </div>
      </form>
    </div>
  );
}
