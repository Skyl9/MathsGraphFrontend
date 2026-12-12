import { useState } from "react";
import { NodePageSkeleton } from "../components/Skeletons";
import { Navigate, useParams } from "react-router-dom";
import { useEntityEdit } from "../hooks/useEntityEdit.ts";
import Token from "../services/token";
import EditIcon from "@mui/icons-material/Edit";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import { IconButton, Button, Switch, FormControlLabel } from "@mui/material";
import { EditModal } from "../components/EditModal";
import { ReportIssueButton } from "../components/Issue";
import FavoriteButton from "../components/FavoriteButton";
import { Mathematicien } from "../types/ApiTypes/mathematicien";
import MathMarkdown from "../components/MathMarkdown";
import { useTranslation } from "react-i18next";
import {
  DetailsGrid,
  MainContentColumn,
  ConceptHeader,
  ConceptTitleRow,
  ConceptTitle,
  MathCard,
  MathCardHeader,
  MathCardTitle,
  MathCardBody,
  SidebarColumn,
  SidebarCard,
  SidebarCardTitle,
  MetadataList,
  MetadataItem,
  MetadataLabel,
  MetadataValue,
  SidebarActions,
} from "./NodePage.styles";
import { SEOMeta } from "../components/SEOMeta";

const MathematicienPage = () => {
  const { id } = useParams<{ id: string }>();
  const {
    data,
    loading,
    error,
    isModalOpen,
    currentEditField,
    newContent,
    setNewContent,
    handleEdit,
    cancelChanges,
    editableFields,
    createField,
    saveChanges,
    refetchData,
  } = useEntityEdit<Mathematicien>("mathematicien", id || "");

  const [isUserConnected] = useState<boolean>(() => Token.isUserConnected());
  const [editModeActive, setEditModeActive] = useState<boolean>(false);
  const { t } = useTranslation();

  if (loading) return <NodePageSkeleton />;
  if (!loading && (error || !data || !data.id)) {
    return <Navigate to="/404" replace />;
  }

  return (
    <>
      <SEOMeta
        title={data?.nom || t("search.filters.mathematician")}
        description={`Découvrez le mathématicien ${data?.nom} sur MathGraph`}
        canonicalUrl={`${window.location.origin}/mathematicien/${id}`}
        imageUrl={`${import.meta.env.VITE_BACKEND_LINK || "http://localhost:8000"}/seo/share-image/mathematicien/${id}`}
      />
      <DetailsGrid>
        {/* Colonne Principale (Gauche) */}
        <MainContentColumn>
          <ConceptHeader>
            <ConceptTitleRow>
              <ConceptTitle variant="h1" component="h1">
                {data?.nom}
              </ConceptTitle>
              <FavoriteButton
                itemId={id as string}
                itemType={"mathematicien"}
              />
              {editModeActive &&
                isUserConnected &&
                editableFields["nom"] &&
                editableFields["nom"].type !== "none" && (
                  <IconButton
                    aria-label={t("common.aria.action_button")}
                    size="small"
                    color="primary"
                    onClick={() => handleEdit("nom")}
                  >
                    <EditIcon fontSize="small" />
                  </IconButton>
                )}
            </ConceptTitleRow>
          </ConceptHeader>

          {/* Biographie Card */}
          <MathCard cardtype="enonce">
            <MathCardHeader>
              <MathCardTitle variant="h6" component="h2">
                {t("entities.biography_title")}
              </MathCardTitle>
              {editModeActive &&
                isUserConnected &&
                editableFields["biographie"] &&
                editableFields["biographie"].type !== "none" && (
                  <IconButton
                    aria-label={t("common.aria.action_button")}
                    size="small"
                    color="primary"
                    onClick={() => handleEdit("biographie")}
                  >
                    <EditIcon fontSize="small" />
                  </IconButton>
                )}
            </MathCardHeader>
            <MathCardBody>
              <MathMarkdown
                content={data?.biographie || t("entities.no_biography")}
              />
            </MathCardBody>
          </MathCard>
        </MainContentColumn>

        {/* Colonne Latérale (Droite) */}
        <SidebarColumn>
          {/* Switch Mode Édition (si connecté) */}
          {isUserConnected && (
            <SidebarCard>
              <FormControlLabel
                control={
                  <Switch
                    checked={editModeActive}
                    onChange={(e) => setEditModeActive(e.target.checked)}
                    color="primary"
                  />
                }
                label={t("node.edit_mode")}
                sx={{ m: 0, width: "100%", justifyContent: "space-between" }}
              />
            </SidebarCard>
          )}

          {/* Carte Métadonnées */}
          <SidebarCard>
            <SidebarCardTitle variant="h6" component="h2">
              {t("entities.personal_info_title")}
            </SidebarCardTitle>
            <MetadataList>
              {/* ID */}
              <MetadataItem>
                <MetadataLabel>{t("entities.id_label")}</MetadataLabel>
                <MetadataValue>
                  <span>{data?.id}</span>
                </MetadataValue>
              </MetadataItem>

              {/* Année / Date de naissance */}
              {(editableFields["birth_year"] ||
                editableFields["date_naissance"]) && (
                <MetadataItem>
                  <MetadataLabel>{t("entities.birth_date")}</MetadataLabel>
                  <MetadataValue>
                    <span>
                      {data?.birth_year !== null &&
                      data?.birth_year !== undefined
                        ? data.birth_year < 0
                          ? `${Math.abs(data.birth_year)} ${t("timeline.bce")}`
                          : String(data.birth_year)
                        : data?.date_naissance || t("entities.unknown")}
                    </span>
                    {editModeActive &&
                      (editableFields["birth_year"]?.type !== "none" ||
                        editableFields["date_naissance"]?.type !== "none") && (
                        <IconButton
                          aria-label={t("common.aria.action_button")}
                          size="small"
                          color="primary"
                          onClick={() =>
                            handleEdit(
                              editableFields["birth_year"]
                                ? "birth_year"
                                : "date_naissance",
                            )
                          }
                        >
                          <EditIcon fontSize="small" />
                        </IconButton>
                      )}
                  </MetadataValue>
                </MetadataItem>
              )}

              {/* Année / Date de décès */}
              {(editableFields["death_year"] ||
                editableFields["date_deces"]) && (
                <MetadataItem>
                  <MetadataLabel>{t("entities.death_date")}</MetadataLabel>
                  <MetadataValue>
                    <span>
                      {data?.death_year !== null &&
                      data?.death_year !== undefined
                        ? data.death_year < 0
                          ? `${Math.abs(data.death_year)} ${t("timeline.bce")}`
                          : String(data.death_year)
                        : data?.date_deces || t("entities.unknown_or_alive")}
                    </span>
                    {editModeActive &&
                      (editableFields["death_year"]?.type !== "none" ||
                        editableFields["date_deces"]?.type !== "none") && (
                        <IconButton
                          aria-label={t("common.aria.action_button")}
                          size="small"
                          color="primary"
                          onClick={() =>
                            handleEdit(
                              editableFields["death_year"]
                                ? "death_year"
                                : "date_deces",
                            )
                          }
                        >
                          <EditIcon fontSize="small" />
                        </IconButton>
                      )}
                  </MetadataValue>
                </MetadataItem>
              )}

              {/* Nationalité */}
              {editableFields["nationalite"] && (
                <MetadataItem>
                  <MetadataLabel>{t("entities.nationality")}</MetadataLabel>
                  <MetadataValue>
                    <span>{data?.nationalite || t("entities.unknown")}</span>
                    {editModeActive &&
                      editableFields["nationalite"].type !== "none" && (
                        <IconButton
                          aria-label={t("common.aria.action_button")}
                          size="small"
                          color="primary"
                          onClick={() => handleEdit("nationalite")}
                        >
                          <EditIcon fontSize="small" />
                        </IconButton>
                      )}
                  </MetadataValue>
                </MetadataItem>
              )}

              {/* Domaines */}
              {editableFields["domaines"] && (
                <MetadataItem>
                  <MetadataLabel>{t("entities.study_fields")}</MetadataLabel>
                  <MetadataValue>
                    <span>
                      {data?.domaines?.join(", ") || t("entities.unknown")}
                    </span>
                    {editModeActive &&
                      editableFields["domaines"].type !== "none" && (
                        <IconButton
                          aria-label={t("common.aria.action_button")}
                          size="small"
                          color="primary"
                          onClick={() => handleEdit("domaines")}
                        >
                          <EditIcon fontSize="small" />
                        </IconButton>
                      )}
                  </MetadataValue>
                </MetadataItem>
              )}
            </MetadataList>
          </SidebarCard>

          {/* Carte Actions */}
          <SidebarCard>
            <SidebarCardTitle variant="h6" component="h2">
              {t("entities.actions_title")}
            </SidebarCardTitle>
            <SidebarActions>
              <Button
                fullWidth
                variant="text"
                startIcon={<ArrowBackIcon />}
                onClick={() => window.history.back()}
                sx={{ borderRadius: 2 }}
              >
                {t("entities.back")}
              </Button>
            </SidebarActions>
          </SidebarCard>

          <ReportIssueButton />
        </SidebarColumn>
      </DetailsGrid>

      {isModalOpen && currentEditField && data && (
        <EditModal<Mathematicien>
          isOpen={isModalOpen}
          onClose={cancelChanges}
          onSave={saveChanges}
          field={currentEditField}
          value={newContent}
          onChange={setNewContent}
          fieldConfig={editableFields[currentEditField]}
          data={data}
          createField={createField}
          refetchData={refetchData}
          isSaving={false}
        />
      )}
    </>
  );
};

export default MathematicienPage;
