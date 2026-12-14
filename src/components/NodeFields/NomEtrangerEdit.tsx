import React from "react";
import { NomEtranger } from "../../types/types";
import { useTranslation } from "react-i18next";

interface NomEtrangerEditProps {
  nomEtranger: NomEtranger;
  index: number;
  onChange: (index: number, updatedNom: NomEtranger) => void;
}

const NomEtrangerEdit: React.FC<NomEtrangerEditProps> = ({
  nomEtranger,
  index,
  onChange,
}) => {
  const { t } = useTranslation();
  return (
    <div className="nom-etranger-edit-line">
      <input
        className="nom-etranger-input"
        type="text"
        placeholder={t("foreign_name.fields.name")}
        value={nomEtranger.translated_name || ""}
        onChange={(e) =>
          onChange(index, { ...nomEtranger, translated_name: e.target.value })
        }
      />
      <input
        className="langue-input"
        type="text"
        placeholder={t("foreign_name.fields.language")}
        value={nomEtranger.language_code || ""}
        onChange={(e) =>
          onChange(index, { ...nomEtranger, language_code: e.target.value })
        }
      />
    </div>
  );
};

export default NomEtrangerEdit;
