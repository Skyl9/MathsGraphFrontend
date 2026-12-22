import { render, screen, waitFor } from "../../utils/test-utils";
import { describe, it, expect, vi, beforeEach } from "vitest";
import UserProfilePage from "../UserProfilePage";
import { Route, Routes } from "react-router-dom";
import { createTestUser } from "../../utils/test-fixtures";

// Mocks
const mockGetUserInfo = vi.fn();
const mockPatchUser = vi.fn();

vi.mock("../../services/api", () => ({
  nodeApi: {
    getUserInfo: (...args: unknown[]) => mockGetUserInfo(...args),
    patchUser: (...args: unknown[]) => mockPatchUser(...args),
  },
}));

vi.mock("../../services/token", () => ({
  default: {
    getUserInfo: () => ({ sub: "testuser" }),
  },
}));

vi.mock("../../components/Skeletons", () => ({
  ProfileSkeleton: () => <div data-testid="profile-skeleton" />,
}));

vi.mock("../../components/AvatarEditModal", () => ({
  AvatarEditModal: () => <div data-testid="avatar-edit-modal" />,
}));

vi.mock("../../components/FavoriteList", () => ({
  default: () => <div data-testid="favorite-list" />,
}));

vi.mock("../../components/UserContributions.tsx", () => ({
  default: () => <div data-testid="user-contributions" />,
}));

vi.mock("../../components/Profile/DraftsPanel", () => ({
  DraftsPanel: () => <div data-testid="drafts-panel" />,
}));

vi.mock("../../components/Issue", () => ({
  ReportIssueButton: () => <div data-testid="report-issue" />,
}));

const renderComponent = (userId = "123") => {
  return render(
    <Routes>
      <Route path="/user/:id" element={<UserProfilePage />} />
    </Routes>,
    { route: `/user/${userId}` },
  );
};

describe("UserProfilePage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("doit afficher le skeleton pendant le chargement", () => {
    // Simuler un chargement infini
    mockGetUserInfo.mockReturnValue(new Promise(() => {}));

    renderComponent();
    expect(screen.getByTestId("profile-skeleton")).toBeInTheDocument();
  });

  it("doit afficher les informations de l'utilisateur après chargement", async () => {
    mockGetUserInfo.mockResolvedValue(
      createTestUser({
        id: 123,
        email: "test@example.com",
        bio: "Hello world",
      }),
    );

    renderComponent();

    await waitFor(() => {
      // Les infos de base s'affichent
      expect(screen.getByText("testuser")).toBeInTheDocument();
      expect(screen.getByText("test@example.com")).toBeInTheDocument();
    });

    // Puisque le token mocké renvoie "testuser", nous sommes sur notre propre profil
    expect(screen.getByText("Bac à Sable LaTeX")).toBeInTheDocument();
    expect(screen.getByText("Mes Brouillons")).toBeInTheDocument();
  });

  it("ne doit pas afficher le bac à sable ni les brouillons sur le profil d'un autre utilisateur", async () => {
    mockGetUserInfo.mockResolvedValue(
      createTestUser({
        id: 456,
        username: "otheruser",
        email: "other@example.com",
        preferred_language: "en",
        bio: "Another user",
      }),
    );

    renderComponent("456");

    await waitFor(() => {
      expect(screen.getByText("otheruser")).toBeInTheDocument();
    });

    // Les sections privées ne doivent pas être rendues
    expect(screen.queryByText("Bac à Sable LaTeX")).not.toBeInTheDocument();
    expect(screen.queryByText("Mes Brouillons")).not.toBeInTheDocument();
  });
});
