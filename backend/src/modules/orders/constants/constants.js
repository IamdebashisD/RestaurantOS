/**
 * Enterprise Finite State Machine (FSM) for Order Lifecycle Transitions.
 * Defines strictly which states are allowed to transition into another state.
 */
// 1. ORDER_CANCEL_TRANSITIONS
export const ORDER_CANCEL_TRANSITIONS = {
    PENDING:   { allowable: true },
    CONFIRMED: { allowable: true },
    PREPARING: { allowable: false, reason: "The kitchen has already started cooking this order" },
    READY:     { allowable: false, reason: "The food is prepared and ready for pickup" },
    SERVED:    { allowable: false, reason: "The order has already been served to the table" },
    COMPLETED: { allowable: false, reason: "The order is already finalized and settled" },
    CANCELLED: { allowable: false, reason: "The order is already cancelled" },
}

// 2. ORDER_CONFIRM_TRANSITIONS
export const ORDER_CONFIRM_TRANSITIONS = {
    PENDING:   { allowable: true },
    CONFIRMED: { allowable: false, reason: "The order is already confirmed" },
    PREPARING: { allowable: false, reason: "The order is already being prepared" },
    READY:     { allowable: false, reason: "The order is already ready" },
    SERVED:    { allowable: false, reason: "The order has already been served" },
    COMPLETED: { allowable: false, reason: "The order is already completed" },
    CANCELLED: { allowable: false, reason: "Cancelled order cannot be confirmed" },
}

// 3. ORDER_PREPARE_TRANSITIONS
export const ORDER_PREPARE_TRANSITIONS = {
    PENDING:   { allowable: false, reason: "Pending order must be confirmed before preparation" },
    CONFIRMED: { allowable: true },
    PREPARING: { allowable: false, reason: "The order is already being prepared" },
    READY:     { allowable: false, reason: "The order is already ready" },
    SERVED:    { allowable: false, reason: "The order has already been served" },
    COMPLETED: { allowable: false, reason: "The order is already completed" },
    CANCELLED: { allowable: false, reason: "Cancelled order cannot be prepared" },
}

// 4. ORDER_READY_TRANSITIONS
export const ORDER_READY_TRANSITIONS = {
    PENDING:   { allowable: false, reason: "Pending order cannot be marked as ready" },
    CONFIRMED: { allowable: false, reason: "Order must be prepared before it can be marked as ready" },
    PREPARING: { allowable: true },
    READY:     { allowable: false, reason: "The order is already ready" },
    SERVED:    { allowable: false, reason: "The order has already been served" },
    COMPLETED: { allowable: false, reason: "The order is already completed" },
    CANCELLED: { allowable: false, reason: "Cancelled order cannot be marked as ready" },
}

// 5. ORDER_SERVE_TRANSITIONS
export const ORDER_SERVE_TRANSITIONS = {
    PENDING:   { allowable: false, reason: "Pending order cannot be served" },
    CONFIRMED: { allowable: false, reason: "Confirmed order must be prepared and ready before it can be served" },
    PREPARING: { allowable: false, reason: "Order is still being prepared" },
    READY:     { allowable: true },
    SERVED:    { allowable: false, reason: "The order has already been served" },
    COMPLETED: { allowable: false, reason: "The order is already completed" },
    CANCELLED: { allowable: false, reason: "Cancelled order cannot be served" },
}

// 6. ORDER_COMPLETE_TRANSITIONS
export const ORDER_COMPLETE_TRANSITIONS = {
    PENDING:   { allowable: false, reason: "Pending order cannot be completed" },
    CONFIRMED: { allowable: false, reason: "Confirmed order cannot be completed before being served" },
    PREPARING: { allowable: false, reason: "Order is still being prepared" },
    READY:     { allowable: false, reason: "Ready order must be served before it can be completed"},
    SERVED:    { allowable: true },
    COMPLETED: { allowable: false, reason: "The order is already completed" },
    CANCELLED: { allowable: false, reason: "Cancelled order cannot be completed" },
}

// 7. ORDER_PAYMENT_TRANSITIONS
export const ORDER_PAYMENT_TRANSITIONS = {
    PENDING:  { allowable: true },
    PAID:     { allowable: false, reason: "Order payment is already completed" },
    FAILED:   { allowable: true },
    REFUNDED: { allowable: false, reason: "Refunded payment cannot be marked as paid" },
}

// 8. ORDER_PAYMENT_FAILED_TRANSITIONS
export const ORDER_PAYMENT_FAILED_TRANSITIONS = {
    PENDING:  { allowable: true },
    PAID:     { allowable: false, reason: "Paid order payment cannot be marked as failed" },
    FAILED:   { allowable: false, reason: "Order payment has already failed" },
    REFUNDED: { allowable: false, reason: "Refunded payment cannot be marked as failed" },
}

// 9. ORDER_PAYMENT_REFUND_TRANSITIONS
export const ORDER_PAYMENT_REFUND_TRANSITIONS = {
    PENDING:  { allowable: false, reason: "Pending payment cannot be refunded" },
    PAID:     { allowable: true },
    FAILED:   { allowable: false, reason: "Failed payment cannot be refunded" },
    REFUNDED: { allowable: false, reason: "Order payment has already been refunded" },
}