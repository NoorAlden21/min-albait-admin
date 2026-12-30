import { useState, type FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useParams } from "react-router-dom";
import { BackLink } from "../components/BackLink.tsx";
import { DataTable } from "../components/DataTable.tsx";
import { Panel } from "../components/Facts.tsx";
import { errorText, fieldClass, primaryButtonClass, secondaryButtonClass } from "../components/table.ts";
import { useT } from "../i18n.ts";
import { localizedPair } from "../locale.ts";
import {
  createFeeTier,
  fetchCities,
  fetchFeeTiers,
  updateCity,
  updateFeeTier,
  type FeeTier,
} from "./cities.ts";

export function CityDetailPage() {
  const { t } = useT();
  const { publicId = "" } = useParams();
  const queryClient = useQueryClient();
  const cities = useQuery({
    queryKey: ["admin", "cities"],
    queryFn: ({ signal }) => fetchCities(signal),
  });
  const city = cities.data?.find((item) => item.publicId === publicId) ?? null;
  const tiers = useQuery({
    queryKey: ["admin", "cities", publicId, "fee-tiers"],
    queryFn: ({ signal }) => fetchFeeTiers(publicId, signal),
    enabled: publicId !== "",
  });

  const [nameAr, setNameAr] = useState<string | null>(null);
  const [nameEn, setNameEn] = useState<string | null>(null);
  const [isActive, setIsActive] = useState<boolean | null>(null);
  const [minKm, setMinKm] = useState("0");
  const [maxKm, setMaxKm] = useState("1");
  const [fee, setFee] = useState("0");
  const [tierActive, setTierActive] = useState(true);
  const [editing, setEditing] = useState<FeeTier | null>(null);

  const saveCity = useMutation({
    mutationFn: () =>
      updateCity(publicId, {
        nameAr: nameAr ?? city?.nameAr ?? "",
        nameEn: nameEn ?? city?.nameEn ?? "",
        isActive: isActive ?? city?.isActive ?? true,
      }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["admin", "cities"] });
    },
  });

  const saveTier = useMutation({
    mutationFn: async () => {
      const input = {
        minKm: Number(editing?.minKm ?? minKm),
        maxKm: Number(editing?.maxKm ?? maxKm),
        fee: Number(editing?.fee ?? fee),
        isActive: editing ? editing.isActive : tierActive,
      };
      if (editing) {
        return updateFeeTier(editing.publicId, {
          minKm: Number(minKm),
          maxKm: Number(maxKm),
          fee: Number(fee),
          isActive: tierActive,
        });
      }
      return createFeeTier(publicId, input);
    },
    onSuccess: async () => {
      setEditing(null);
      setMinKm("0");
      setMaxKm("1");
      setFee("0");
      setTierActive(true);
      await queryClient.invalidateQueries({ queryKey: ["admin", "cities", publicId, "fee-tiers"] });
    },
  });

  function startEdit(tier: FeeTier) {
    setEditing(tier);
    setMinKm(tier.minKm);
    setMaxKm(tier.maxKm);
    setFee(String(Number(tier.fee)));
    setTierActive(tier.isActive);
  }

  function onCitySubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    saveCity.mutate();
  }

  function onTierSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    saveTier.mutate();
  }

  return (
    <div className="space-y-4">
      <BackLink to="/cities">{t("backToList")}</BackLink>
      <h1 className="text-2xl font-bold text-text-strong">
        {city ? localizedPair(city.nameEn ?? "", city.nameAr) : t("cities")}
      </h1>
      {cities.isError ? (
        <p role="alert" className="text-sm whitespace-pre-line">
          {errorText(cities.error)}
        </p>
      ) : null}
      {city ? (
        <Panel title={t("edit")}>
          <form onSubmit={onCitySubmit} className="grid gap-3 md:grid-cols-4">
            <label className="text-sm font-semibold">
              {t("nameAr")}
              <input
                value={nameAr ?? city.nameAr}
                onChange={(event) => setNameAr(event.target.value)}
                className={fieldClass}
              />
            </label>
            <label className="text-sm font-semibold">
              {t("nameEn")}
              <input
                value={nameEn ?? city.nameEn ?? ""}
                onChange={(event) => setNameEn(event.target.value)}
                className={fieldClass}
              />
            </label>
            <label className="flex items-end gap-2 text-sm font-semibold">
              <input
                type="checkbox"
                checked={isActive ?? city.isActive}
                onChange={(event) => setIsActive(event.target.checked)}
              />
              {t("isActive")}
            </label>
            <div className="flex items-end">
              <button type="submit" disabled={saveCity.isPending} className={primaryButtonClass}>
                {t("save")}
              </button>
            </div>
          </form>
          {saveCity.isError ? (
            <p role="alert" className="mt-3 text-sm whitespace-pre-line">
              {errorText(saveCity.error)}
            </p>
          ) : null}
        </Panel>
      ) : null}
      <Panel title={editing ? t("edit") : t("newFeeTier")}>
        <form onSubmit={onTierSubmit} className="grid gap-3 md:grid-cols-5">
          <label className="text-sm font-semibold">
            {t("minKm")}
            <input value={minKm} onChange={(event) => setMinKm(event.target.value)} className={fieldClass} />
          </label>
          <label className="text-sm font-semibold">
            {t("maxKm")}
            <input value={maxKm} onChange={(event) => setMaxKm(event.target.value)} className={fieldClass} />
          </label>
          <label className="text-sm font-semibold">
            {t("fee")}
            <input value={fee} onChange={(event) => setFee(event.target.value)} className={fieldClass} />
          </label>
          <label className="flex items-end gap-2 text-sm font-semibold">
            <input
              type="checkbox"
              checked={tierActive}
              onChange={(event) => setTierActive(event.target.checked)}
            />
            {t("isActive")}
          </label>
          <div className="flex items-end gap-2">
            <button type="submit" disabled={saveTier.isPending} className={primaryButtonClass}>
              {editing ? t("save") : t("create")}
            </button>
            {editing ? (
              <button
                type="button"
                className={secondaryButtonClass}
                onClick={() => {
                  setEditing(null);
                  setMinKm("0");
                  setMaxKm("1");
                  setFee("0");
                  setTierActive(true);
                }}
              >
                {t("cancel")}
              </button>
            ) : null}
          </div>
        </form>
        {saveTier.isError ? (
          <p role="alert" className="mt-3 text-sm whitespace-pre-line">
            {errorText(saveTier.error)}
          </p>
        ) : null}
      </Panel>
      <DataTable
        title={t("feeTiers")}
        columns={[t("minKm"), t("maxKm"), t("fee"), t("status"), t("edit")]}
        rows={
          tiers.data?.map((tier) => ({
            id: tier.publicId,
            cells: [
              tier.minKm,
              tier.maxKm,
              tier.fee,
              tier.isActive ? t("active") : t("inactive"),
              <button key={tier.publicId} type="button" className={secondaryButtonClass} onClick={() => startEdit(tier)}>
                {t("edit")}
              </button>,
            ],
          })) ?? []
        }
        isLoading={tiers.isLoading}
        error={tiers.isError ? errorText(tiers.error) : null}
      />
    </div>
  );
}
