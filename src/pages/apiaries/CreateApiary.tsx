// src/pages/apiaries/CreateApiary.tsx
import React, { useEffect, useMemo, useRef, useState } from "react";
import { IonAlert, useIonAlert, useIonRouter } from "@ionic/react";
import { Geolocation } from "@capacitor/geolocation";
import LeafletMap from "../../components/map/LeafletMap";
import { ApiariesService } from "../../services/Apiaries";
import { useHistory, useLocation } from "react-router";
import { Link } from "react-router-dom";

type NominatimHit = {
  display_name: string;
  lat: string;
  lon: string;
  category?: string; // Nominatim costuma usar "category"
  class?: string;    // Alguns exemplos antigos usam "class"
  type?: string;     // "city" | "town" | "village" | "municipality" | ...
  address?: {
    city?: string;
    town?: string;
    village?: string;
    municipality?: string;
    state?: string;
    region?: string;
    county?: string;
    state_district?: string;
    postcode?: string;
    country?: string;
    country_code?: string;
  };
};

const CITY_TYPES = new Set(["city", "town", "village", "municipality"]);

const CreateApiary: React.FC = () => {
  const router = useIonRouter();
  const history = useHistory();
  const [presentAlert] = useIonAlert();

  // query param email (mantido do seu código)
  function useQuery() {
    const { search } = useLocation();
    return useMemo(() => new URLSearchParams(search), [search]);
  }
  const query = useQuery();
  const [email] = useState<string>(query.get("email") || "");

  // Campos do formulário
  const [instagram, setInstagram] = useState("");
  const [phone, setPhone] = useState("");
  const [name, setName] = useState("");
  const [content, setContent] = useState("");

  // Autocomplete de cidade (Nominatim)
  const [cityInput, setCityInput] = useState("");
  const [cityOptions, setCityOptions] = useState<NominatimHit[]>([]);
  const [openDropdown, setOpenDropdown] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [loadingCities, setLoadingCities] = useState(false);
  const [cityError, setCityError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  // Selecionados para enviar ao backend
  const [citySelected, setCitySelected] = useState<string>("");
  const [stateSelected, setStateSelected] = useState<string>("");
  const [countrySelected, setCountrySelected] = useState<string>("");

  // Posição (mapa)
  const [currentLat, setCurrentLat] = useState<number | null>(null);
  const [currentLng, setCurrentLng] = useState<number | null>(null);

  // UI
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    // limpa modais bootstrap residuais
    document.getElementById("loaderPage")?.style?.setProperty("display", "none");
    const bs = (window as any).bootstrap;
    const el = document.getElementById("mdllUploadItem");
    const instance =
      bs?.Modal?.getInstance?.(el) ?? bs?.Modal?.getOrCreateInstance?.(el);
    instance?.hide?.();
  }, []);

  // Fecha dropdown ao clicar fora
  useEffect(() => {
    function handleClickOutside(ev: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(ev.target as Node)) {
        setOpenDropdown(false);
        setActiveIndex(-1);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const getLocation = async () => {
    try {
      const coordinates = await Geolocation.getCurrentPosition({ enableHighAccuracy: true });
      return {
        latitude: coordinates.coords.latitude,
        longitude: coordinates.coords.longitude,
      };
    } catch {
      // fallback simples
      return { latitude: 0, longitude: 0 };
    }
  };


  // Helpers de extração
  const extractCity = (a: NominatimHit["address"]) =>
    a?.city || a?.town || a?.village || a?.municipality || "";

  const extractState = (a: NominatimHit["address"]) =>
    a?.state || a?.region || a?.county || a?.state_district || "";

  const extractCountry = (a: NominatimHit["address"]) => a?.country || "";

  // Debounce do input da cidade + busca Nominatim
  useEffect(() => {
    // invalida seleção se digitar de novo
    setCitySelected("");
    setStateSelected("");
    setCountrySelected("");

    if (!cityInput || cityInput.trim().length < 2) {
      setCityOptions([]);
      setOpenDropdown(false);
      setCityError(null);
      if (abortRef.current) abortRef.current.abort();
      return;
    }

    const handle = setTimeout(async () => {
      if (abortRef.current) abortRef.current.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      setLoadingCities(true);
      setCityError(null);
      try {
        // Dica: para restringir ao Brasil, acrescente &countrycodes=br
        const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(
          cityInput
        )}&format=jsonv2&addressdetails=1&accept-language=pt-BR&limit=8&dedupe=1`;

        const res = await fetch(url, {
          signal: controller.signal,
          headers: {
            // Opcionalmente identifique seu app/domínio p/ Nominatim:
            // "User-Agent": "AbelhasApp/1.0 (contato@seu-dominio.com)"
          },
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data: NominatimHit[] = await res.json();

        // Filtrar apenas lugares urbanos:
        // aceita se for "place"+"city/town/village/municipality"
        // ou, caso não venha "type", se houver nome de cidade no address
        const filtered = (data || []).filter((d) => {
          const isPlace = d.category === "place" || d.class === "place";
          const isCityType = d.type ? CITY_TYPES.has(d.type) : false;
          const hasCityInAddress = !!extractCity(d.address);
          return (isPlace && isCityType) || hasCityInAddress;
        });

        setCityOptions(filtered);
        setOpenDropdown(true);
        setActiveIndex(filtered.length ? 0 : -1);
      } catch (err: any) {
        if (err?.name !== "AbortError") {
          setCityError("Falha ao buscar cidades. Tente novamente.");
          setCityOptions([]);
          setOpenDropdown(true);
        }
      } finally {
        setLoadingCities(false);
      }
    }, 300);

    return () => clearTimeout(handle);
  }, [cityInput]);

  const onPickCity = (opt: NominatimHit) => {
    const a = opt.address || {};
    const pickedCity = extractCity(a);
    const pickedState = extractState(a);
    const pickedCountry = extractCountry(a);

    setCityInput(pickedCity); // mostra o nome na caixa
    setCitySelected(pickedCity);
    setStateSelected(pickedState);
    setCountrySelected(pickedCountry);
    setOpenDropdown(false);
    setActiveIndex(-1);

    // centraliza mapa no ponto sugerido
    const lat = parseFloat(opt.lat);
    const lon = parseFloat(opt.lon);
    if (!Number.isNaN(lat) && !Number.isNaN(lon)) {
      setCurrentLat(lat);
      setCurrentLng(lon);
    }
  };

  const onCityKeyDown: React.KeyboardEventHandler<HTMLInputElement> = (e) => {
    if (!openDropdown) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((i) => (cityOptions.length ? (i + 1) % cityOptions.length : -1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((i) =>
        cityOptions.length ? (i - 1 + cityOptions.length) % cityOptions.length : -1
      );
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (activeIndex >= 0 && activeIndex < cityOptions.length) {
        onPickCity(cityOptions[activeIndex]);
      }
    } else if (e.key === "Escape") {
      setOpenDropdown(false);
      setActiveIndex(-1);
      inputRef.current?.blur();
    }
  };

  const validate = () => {
    const errors: string[] = [];
    if (name === "") errors.push("Digite o nome do seu apiário/meliponário.");
    // Cidade precisa ser escolhida da lista p/ garantirmos state/country corretos
    if (!citySelected) errors.push("Selecione uma cidade na lista sugerida.");
    // Regex simples para Instagram (sem @, só usuário ou url curta)
    if (
      instagram &&
      !/^([A-Za-z0-9._]{1,30}|https?:\/\/(www\.)?instagram\.com\/[A-Za-z0-9._-]+\/?)$/.test(
        instagram
      )
    ) {
      errors.push("Instagram inválido.");
    }
    // Telefone permissivo
    if (phone && !/^[0-9()+\-\s.]{6,25}$/.test(phone)) {
      errors.push("Telefone inválido.");
    }
    return errors;
  };

  const saveApiary = async () => {
    const errs = validate();
    if (errs.length) {
      presentAlert({
        header: "Erro!",
        message: errs[0],
        buttons: [
          {
            text: "Ok",
            role: "cancel",
          },
        ],
      });
      return;
    }

    setSaving(true);
    try {
      const fallback = await getLocation();
      const payload = {
        latitude: currentLat ?? fallback.latitude,
        longitude: currentLng ?? fallback.longitude,
        instagram: instagram || null,
        phone: phone || null,
        city: citySelected.trim(),
        state: stateSelected.trim(),
        country: countrySelected.trim(),
        content: content || "",
        name: name || "",
      };

      await ApiariesService.create(payload);

      if (email !== "") {
        history.replace(`/verify-email?email=${encodeURIComponent(email)}`);
        return;
      }

      router.push(`/apiaries`);
    } catch (err: any) {
      console.error("❌ Erro ao salvar apiário:", err?.response?.data ?? err);
      const msg =
        err?.response?.data?.message ||
        "Ocorreu um erro ao salvar. Verifique os dados e tente novamente.";
      alert(msg);
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <div className="space-sticky" />
      <div className="create-apiary" ref={containerRef}>
        <header className="heade-sticky">
          <div className="un-title-default">
            <div className="text">
              <h2>Cadastre seu Meliponário/Apiário</h2>
              <p>Informe dados de contato, escolha a cidade e selecione a localização no mapa.</p>
            </div>
          </div>
        </header>

        <section className="un-create-collectibles">
          <div className="form-group">
            <label>Nome do Meliponário/Apiário</label>
            <input
              className="form-control"
              placeholder="ex: Meliponário Céu Azul"
              value={name}
              onChange={(e) => setName(e.currentTarget.value)}
              inputMode="text"
              autoCapitalize="off"
              autoCorrect="off"
            />
          </div>

          <div className="form-group">
            <label>Instagram (opcional)</label>
            <input
              className="form-control"
              placeholder="ex: mel_do_cerrado"
              value={instagram}
              onChange={(e) => setInstagram(e.currentTarget.value)}
              inputMode="text"
              autoCapitalize="off"
              autoCorrect="off"
            />
          </div>

          <div className="form-group">
            <label>Telefone (opcional)</label>
            <input
              className="form-control"
              placeholder="ex: +55 61 99999-0000"
              value={phone}
              onChange={(e) => setPhone(e.currentTarget.value)}
              inputMode="tel"
            />
          </div>

          <div className="form-group" style={{ position: "relative" }}>
            <label htmlFor="cityInput">Cidade</label>
            <input
              id="cityInput"
              ref={inputRef}
              className={`form-control ${citySelected ? "is-valid" : cityInput ? "is-invalid" : ""
                }`}
              placeholder="Digite pelo menos 2 letras…"
              value={cityInput}
              onChange={(e) => setCityInput(e.currentTarget.value)}
              onFocus={() => cityOptions.length && setOpenDropdown(true)}
              onKeyDown={onCityKeyDown}
              role="combobox"
              aria-expanded={openDropdown}
              aria-autocomplete="list"
              aria-controls="city-listbox"
              aria-activedescendant={
                activeIndex >= 0 ? `city-opt-${activeIndex}` : undefined
              }
              autoComplete="off"
              autoCapitalize="none"
              autoCorrect="off"
            />

            {openDropdown && (
              <div
                className="autocomplete-dropdown shadow"
                style={{
                  position: "absolute",
                  zIndex: 1000,
                  top: "100%",
                  left: 0,
                  right: 0,
                  background: "#fff",
                  border: "1px solid #e5e5e5",
                  borderTop: "none",
                  maxHeight: 280,
                  overflowY: "auto",
                  borderRadius: "0 0 .5rem .5rem",
                }}
              >
                {loadingCities && (
                  <div className="p-3 small text-muted">Buscando…</div>
                )}

                {!loadingCities && cityError && (
                  <div className="p-3 text-danger small">{cityError}</div>
                )}

                {!loadingCities && !cityError && cityOptions.length === 0 && (
                  <div className="p-3 small text-muted">Nenhum resultado.</div>
                )}

                {!loadingCities && !cityError && cityOptions.length > 0 && (
                  <ul
                    id="city-listbox"
                    role="listbox"
                    aria-label="Sugestões de cidade"
                    style={{ listStyle: "none", margin: 0, padding: 0 }}
                  >
                    {cityOptions.map((opt, i) => {
                      const a = opt.address || {};
                      const city = extractCity(a) || opt.display_name.split(",")[0];
                      const state = extractState(a);
                      const country = extractCountry(a);
                      return (
                        <li
                          id={`city-opt-${i}`}
                          key={`${opt.lat}-${opt.lon}-${i}`}
                          role="option"
                          aria-selected={i === activeIndex}
                          onMouseDown={(e) => e.preventDefault()} // evita blur do input
                          onClick={() => onPickCity(opt)}
                          onMouseEnter={() => setActiveIndex(i)}
                          style={{
                            padding: "10px 12px",
                            background: i === activeIndex ? "#f6f6f6" : "#fff",
                            cursor: "pointer",
                            borderTop: "1px solid #f0f0f0",
                          }}
                        >
                          <div className="fw-semibold">
                            {city}
                          </div>
                          <div className="small text-muted">
                            {state ? `${state}, ` : ""}
                            {country}
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            )}
          </div>

          <div className="form-group">
            <label>Conteúdo / Observações</label>
            <textarea
              className="form-control"
              rows={4}
              placeholder="Ex.: características do local, acesso, flora etc."
              value={content}
              onChange={(e) => setContent(e.target.value)}
            />
          </div>

          <div className="text mt-3">
            <h2>Selecione a localização</h2>
            <p>Mova o mapa ou arraste o marcador para definir o ponto.</p>
          </div>

          <div className="form-group">
            <LeafletMap
              draggable={true}
              watchPosition={true}
              onPositionChange={(lat: number, lng: number) => {
                setCurrentLat(lat);
                setCurrentLng(lng);
              }}
            />
            <div className="small text-muted mt-2">
              Lat: {currentLat?.toFixed(6) ?? "—"} | Lng: {currentLng?.toFixed(6) ?? "—"}
            </div>
          </div>

          <div className="d-flex justify-content-around">
            <Link
              className="btn btn-bid-items btn-create bg-white border border-solid border-snow text-dark"
              style={{ minWidth: "100px" }}
              to="/"
            >
              <p style={{ color: "#000" }}>Cancelar</p>
              <div className="ico">
                <i className="ri-arrow-drop-left-line" style={{ color: "#000" }} />
              </div>
            </Link>
            <button onClick={saveApiary} className="btn btn-bid-items" style={{ right: 0 }} disabled={saving}>
              <p>{saving ? "Salvando..." : "Cadastrar Apiário "}</p>
              <div className="ico">
                <i className="ri-arrow-drop-right-line" />
              </div>
            </button>
          </div>
        </section>
      </div>
    </>
  );
};

export default CreateApiary;
