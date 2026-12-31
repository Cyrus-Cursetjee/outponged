import React, { act } from "react";
import { createRoot } from "react-dom/client";
import { MemoryRouter } from "react-router-dom";
import { afterEach, expect, it, vi } from "vitest";
import { Context } from "../../../../Context";
import { authenticatedFetch } from "../../../../api-client";
import EditProfile from "./EditProfile";

vi.mock("../../../../api-client", () => ({ authenticatedFetch: vi.fn() }));

let root;
let container;

async function openProfile(phoneNumber) {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  const person = { personId: "1", firstName: "Sam", lastName: "Lee", phoneNumber };
  authenticatedFetch.mockResolvedValue({ ok: true, json: async () => person });
  container = document.body.appendChild(document.createElement("div"));
  root = createRoot(container);
  await act(async () => {
    root.render(
      <MemoryRouter>
        <Context.Provider value={[person, vi.fn()]}>
          <EditProfile />
        </Context.Provider>
      </MemoryRouter>
    );
  });
  return {
    phone: container.querySelector("#phone-number"),
    save: container.querySelector('button[type="submit"]'),
  };
}

afterEach(() => {
  act(() => root.unmount());
  container.remove();
  authenticatedFetch.mockReset();
  vi.unstubAllGlobals();
});

function replaceNumber(input, value) {
  // Use the native setter to simulate a user editing a controlled React input.
  const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set;
  act(() => {
    setter.call(input, value);
    input.dispatchEvent(new Event("input", { bubbles: true }));
  });
}

it("formats a new phone number and saves only the completed value", async () => {
  const { phone, save } = await openProfile("");
  expect(save.disabled).toBe(true);
  replaceNumber(phone, "0123456789");
  expect(save.disabled).toBe(true);
  replaceNumber(phone, "202555");
  expect(save.disabled).toBe(true);
  replaceNumber(phone, "2025550123");
  expect(phone.value).toBe("(202) 555-0123");
  await act(async () => save.click());
  const [, patch] = authenticatedFetch.mock.lastCall;
  expect(patch.method).toBe("PATCH");
  expect(JSON.parse(patch.body)).toEqual({ phoneNumber: "(202) 555-0123" });
});

it("leaves an existing number unchanged until edited and clears it without mask characters", async () => {
  const { phone, save } = await openProfile("(202) 555-0123");
  expect(phone.value).toBe("(202) 555-0123");
  expect(save.disabled).toBe(true);
  replaceNumber(phone, "");
  await act(async () => save.click());
  expect(JSON.parse(authenticatedFetch.mock.lastCall[1].body)).toEqual({ phoneNumber: "" });
});
