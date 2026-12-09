import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import HostStationForm, { validateHostForm } from "./HostStationForm";
import { mockFetch, jsonResponse } from "../test/utils";

function fillValid() {
  userEvent.type(screen.getByLabelText("Station name"), "Test Plaza Charger");
  userEvent.type(screen.getByLabelText("Street address"), "12 MG Road");
  userEvent.type(screen.getByLabelText("City"), "Pune");
  userEvent.type(screen.getByLabelText("Latitude"), "18.52");
  userEvent.type(screen.getByLabelText("Longitude"), "73.85");
  userEvent.type(screen.getByLabelText("Power (kW)"), "60");
  userEvent.type(screen.getByLabelText("Your name"), "Asha");
  userEvent.type(screen.getByLabelText("Email"), "asha@example.com");
}

const submit = () => userEvent.click(screen.getByRole("button", { name: /submit station for review/i }));

test("blocks submission and explains every invalid field", () => {
  const fetch = mockFetch(() => jsonResponse({}));
  render(<HostStationForm />);
  submit();
  expect(fetch).not.toHaveBeenCalled();
  expect(screen.getByText(/enter the station name/i)).toBeInTheDocument();
  expect(screen.getByText(/valid email/i)).toBeInTheDocument();
  expect(screen.getByLabelText("Station name")).toHaveAttribute("aria-invalid", "true");
  expect(screen.getByLabelText("Station name")).toHaveFocus();
});

test("submits valid data and shows the server's reference", async () => {
  const fetch = mockFetch(() => jsonResponse({ data: { id: "ref-123", status: "pending" } }, 201));
  render(<HostStationForm />);
  fillValid();
  submit();
  expect(await screen.findByText(/your station was submitted/i)).toBeInTheDocument();
  expect(screen.getByText("ref-123")).toBeInTheDocument();
  const [url, init] = fetch.mock.calls[0];
  expect(url).toMatch(/\/api\/station-submissions$/);
  expect(JSON.parse(init.body).connectors).toEqual([{ type: "CCS2", powerKw: 60, count: 1 }]);
});

test("maps server validation errors onto fields", async () => {
  mockFetch(() =>
    jsonResponse({ error: "Please fix the highlighted fields.", fields: { contactEmail: "Email domain rejected." } }, 422),
  );
  render(<HostStationForm />);
  fillValid();
  submit();
  expect(await screen.findByText("Email domain rejected.")).toBeInTheDocument();
  expect(screen.getByText("Your station wasn't submitted")).toBeInTheDocument();
});

test("never shows success when the network fails", async () => {
  mockFetch(() => Promise.reject(new TypeError("Failed to fetch")));
  render(<HostStationForm />);
  fillValid();
  submit();
  expect(await screen.findByText("Your station wasn't submitted")).toBeInTheDocument();
  await waitFor(() => expect(screen.queryByText(/your station was submitted/i)).not.toBeInTheDocument());
  expect(screen.getByRole("button", { name: /submit station for review/i })).toBeEnabled();
});

test("connector rows can be added and removed", () => {
  render(<HostStationForm />);
  expect(screen.getByRole("button", { name: "Remove connector 1" })).toBeDisabled();
  userEvent.click(screen.getByRole("button", { name: /add another connector/i }));
  expect(screen.getAllByLabelText("Power (kW)")).toHaveLength(2);
  userEvent.click(screen.getByRole("button", { name: "Remove connector 2" }));
  expect(screen.getAllByLabelText("Power (kW)")).toHaveLength(1);
});

test("validator rejects out-of-range coordinates and power", () => {
  const errors = validateHostForm({
    stationName: "Good name",
    address: "Good address",
    city: "Pune",
    latitude: "95",
    longitude: "73",
    connectors: [{ type: "CCS2", powerKw: "900", count: "1" }],
    contactName: "Asha",
    contactEmail: "asha@example.com",
    contactPhone: "",
  });
  expect(Object.keys(errors).sort()).toEqual(["connectors", "latitude"]);
});
