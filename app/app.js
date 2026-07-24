const registrationForm = document.querySelector("#registration-form");
const registrationResult = document.querySelector("#registration-result");
const checkoutForm = document.querySelector("#checkout-form");
const checkoutResult = document.querySelector("#checkout-result");
const orderStateElement = document.querySelector("#order-state");
const orderResult = document.querySelector("#order-result");

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function showResult(element, kind, message) {
  element.className = `result ${kind}`;
  element.textContent = message;
}

registrationForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const username = document.querySelector("#username").value;
  const email = document.querySelector("#email").value;
  const password = document.querySelector("#password").value;
  const errors = [];

  if (username.length < 3 || username.length > 20) {
    errors.push("USERNAME_LENGTH");
  }
  if (!emailPattern.test(email)) {
    errors.push("EMAIL_INVALID");
  }
  if (password.length < 8 || password.length > 20) {
    errors.push("PASSWORD_LENGTH");
  }

  if (errors.length > 0) {
    showResult(registrationResult, "error", `Registro rechazado: ${errors.join(", ")}`);
    return;
  }

  document.querySelector("#authenticated").checked = true;
  showResult(registrationResult, "success", "Cuenta creada correctamente");
});

checkoutForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const authenticated = document.querySelector("#authenticated").checked;
  const inStock = document.querySelector("#in-stock").checked;
  const paymentApproved = document.querySelector("#payment-approved").checked;

  if (!authenticated) {
    showResult(checkoutResult, "error", "LOGIN_REQUIRED");
  } else if (!inStock) {
    showResult(checkoutResult, "error", "OUT_OF_STOCK");
  } else if (!paymentApproved) {
    showResult(checkoutResult, "error", "PAYMENT_REJECTED");
  } else {
    showResult(checkoutResult, "success", "ORDER_CREATED");
    setOrderState("CREADO");
  }
});

const transitions = {
  CREADO: { PAY: "PAGADO", CANCEL: "CANCELADO" },
  PAGADO: { PREPARE: "PREPARANDO", CANCEL: "CANCELADO" },
  PREPARANDO: { SHIP: "ENVIADO" },
  ENVIADO: { DELIVER: "ENTREGADO" },
  ENTREGADO: {},
  CANCELADO: {},
};

let orderState = localStorage.getItem("istqb-order-state") || "CREADO";

function setOrderState(nextState) {
  orderState = nextState;
  localStorage.setItem("istqb-order-state", nextState);
  orderStateElement.textContent = nextState;
}

document.querySelectorAll("[data-action]").forEach((button) => {
  button.addEventListener("click", () => {
    const action = button.dataset.action;
    const nextState = transitions[orderState]?.[action];

    if (!nextState) {
      showResult(orderResult, "error", `TRANSITION_NOT_ALLOWED: ${orderState} + ${action}`);
      return;
    }

    const previousState = orderState;
    setOrderState(nextState);
    showResult(orderResult, "success", `${previousState} → ${nextState}`);
  });
});

document.querySelector("#reset-order").addEventListener("click", () => {
  setOrderState("CREADO");
  showResult(orderResult, "neutral", "Pedido reiniciado");
});

setOrderState(orderState);
