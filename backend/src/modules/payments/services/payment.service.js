import mongoose from "mongoose"
import crypto from "node:crypto"
import ApiError from "../../../utils/api-error.js"

import {
    createPayment,
    findPaymentByTransactionId,
    findPaymentById,
    findPaymentsByRestaurant,
    countPaymentsByRestaurant,
    findPaymentsByInvoice,
    findPaymentsByOrder,
    findPaymentByNumber,
    updatePaymentById,
} from "../repositories/payment.repository.js"

import { findInvoiceById, updateInvoiceById } from "../../invoices/repositories/invoice.repository.js"
import { findOrderById, updateOrderById } from "../../orders/repositories/order.repository.js"
import { updateTableById } from "../../restaurant-tables/repositories/restaurant-table.repository.js"
import { createNotificationService } from "../../notifications/services/notification.service.js"


// Create Payment
export async function createPaymentService({ 
    restaurantId,
    invoiceId, 
    method, 
    transactionId = undefined, 
    gatewayMetadata = {},
    recipientId = null 
}) {
    const preCheckInvoice = await findInvoiceById(invoiceId)

    if (!preCheckInvoice) throw ApiError.notFound("Invoice not found")
    const invoiceRestaurantId = preCheckInvoice.restaurant?._id?.toString() ?? preCheckInvoice.restaurant?.toString()
    if (invoiceRestaurantId !== restaurantId) throw ApiError.notFound("Invoice not found")
    if (preCheckInvoice.status !== "ISSUED") {
        throw ApiError.conflict(
            `Payment cannot be created for an invoice with ${preCheckInvoice.status} status`
        )
    }

    const session = await mongoose.startSession()

    try {
        let createdPayment

        await session.withTransaction(async () => {
            const invoice = await findInvoiceById(invoiceId, session)
            if (!invoice) throw ApiError.notFound("Invoice not found")
            if (invoice.status !== "ISSUED") {
                throw ApiError.conflict(`Invoice status changed to ${invoice.status} by another operator`)
            }
            if (transactionId) {
                const duplicatePayment = await findPaymentByTransactionId(transactionId, session)
                if (duplicatePayment) throw ApiError.conflict("This bank transaction tracking ID has already been settled")
            }

            const targetOrderId = invoice.order?._id?.toString() ?? invoice.order?.toString()
            const targetTableId = invoice.table?._id?.toString() ?? invoice.table?.toString()
            const paymentNumber = `PAY-${Date.now()}-${crypto.randomInt(1000, 10000)}`
            // Create and finalize the payment ledger record entry
            createdPayment = await createPayment(
                {
                    paymentNumber,
                    restaurant: invoice.restaurant,
                    invoice: invoice._id,
                    order: targetOrderId,
                    customer: invoice.customer?._id ?? invoice.customer,
                    amount: invoice.totalAmount,
                    method,
                    status: "COMPLETED",
                    transactionId,
                    paidAt: new Date(),
                    gatewayMetadata
                }, 
                session
            )

            /* 
             * Mark invoice as paid
             * Mark order payment status as paid
             * Release restaurant table
             */
            await updateInvoiceById(invoiceId, { status: "PAID", paidAt: Date.now()}, session)
            await updateOrderById(targetOrderId, { paymentStatus: "PAID" }, session)
            await updateTableById(targetTableId, { status: "AVAILABLE" }, session)
        })

        // Fire PAYMENT_COMPLETED notification
        if (recipientId && createdPayment) {
            createNotificationService({
                restaurantId,
                recipientId,
                type: "PAYMENT_COMPLETED",
                title: `Payment settled (${createdPayment.paymentNumber})`,
                message: `Payment of \u20B9${createdPayment.amount.toFixed(2)} via ${createdPayment.method} has been completed.`,
                data: {
                    paymentId: createdPayment._id,
                    paymentNumber: createdPayment.paymentNumber,
                    invoiceId: createdPayment.invoice,
                    orderId: createdPayment.order,
                    amount: createdPayment.amount,
                    method: createdPayment.method
                }
            }).catch((err) => {
                console.error("⚠️ [Notification Failure] PAYMENT_COMPLETED alert skipped:", err.message)
            })
        }

        return createdPayment

    } catch (error) {
        // Fire PAYMENT_FAILED notification before rethrowing the error
        if (recipientId) {
            createNotificationService({
                restaurantId,
                recipientId,
                type: "PAYMENT_FAILED",
                title: `Payment Failed (${preCheckInvoice.invoiceNumber || "Invoice"})`,
                message: `Payment of ₹${preCheckInvoice.totalAmount.toFixed(2)} via ${method} failed: ${error.message || "Settlement error"}.`,
                data: {
                    invoiceId: preCheckInvoice._id,
                    orderId: preCheckInvoice.order,
                    amount: preCheckInvoice.totalAmount,
                    method,
                    transactionId: transactionId || null,
                    reason: error.message || "Unknown settlement error"
                }
            }).catch((err) => {
                console.error("⚠️ [Notification Failure] PAYMENT_FAILED alert skipped:", err.message)
            })
        }

        if (error instanceof ApiError) throw error
        throw ApiError.internal(
            "Failed to create payment due to a database error",
            error
        )
    } finally {
        await session.endSession()
    }
}

// Get Payment by ID
export async function getPaymentByIdService({ restaurantId, paymentId }) {
    const payment = await findPaymentById(paymentId) 
    if (!payment) throw ApiError.notFound("Payment not found")
    const paymentRestaurantId = payment.restaurant?._id?.toString() ?? payment.restaurant?.toString()
    if (paymentRestaurantId !== restaurantId) throw ApiError.notFound("Payment not found")
    return payment
}

// Get All Payments for a Restaurant
export async function getRestaurantPaymentsService({ restaurantId, page = 1, limit = 10 }) {
    //Basic pagination calculation
    const parsedPage = Math.max(1, parseInt(page, 10))
    const parsedLimit = Math.max(1, Math.min(100, parseInt(limit, 10)))
    const skip = (parsedPage - 1) * parsedLimit

    const [payments, totalItems] = await Promise.all([
        findPaymentsByRestaurant({ restaurantId, options: { skip, limit: parsedLimit } }),
        countPaymentsByRestaurant(restaurantId)
    ])
    const totalPages = Math.ceil(totalItems / parsedLimit)
    return {
        payments,
        pagination: {
            page: parsedPage,
            limit: parsedLimit,
            totalItems,
            totalPages,
            hasNextPage: parsedPage < totalPages,
            hasPrevPage: parsedPage > 1
        }
    }
}

// Get Payments by Invoice
export async function getPaymentsByInvoiceService({ restaurantId, invoiceId }) {
    const invoice = await findInvoiceById(invoiceId)
    if (!invoice) throw ApiError.notFound("Invoice not found")
    const invoiceRestaurantId = invoice.restaurant?._id?.toString() ?? invoice.restaurant?.toString()
    if (invoiceRestaurantId !== restaurantId) throw ApiError.notFound("Invoice not found")
    return await findPaymentsByInvoice(invoiceId)
}

// Get Payments by Order
export async function getPaymentsByOrderService({ restaurantId, orderId }) {
    const order = await findOrderById(orderId)
    if (!order) throw ApiError.notFound("Order not found")
    const orderRestaurantId = order.restaurant?._id?.toString() ?? order.restaurant?.toString()
    if (orderRestaurantId !== restaurantId) throw ApiError.notFound("Order not found")
    return await findPaymentsByOrder(orderId)
}

// Get Payments by payment-number
export async function getPaymentByNumberService({ restaurantId, paymentNumber }) {
    if (!paymentNumber) {
        throw ApiError.badRequest("Payment number reference is required for lookups")
    }
    const payment = await findPaymentByNumber(paymentNumber.trim())
    if (!payment) throw ApiError.notFound("Payment record not found")
    const paymentRestaurantId = payment.restaurant?._id?.toString() ?? payment.restaurant?.toString()
    if (paymentRestaurantId !== restaurantId) throw ApiError.notFound("Payment record not found")
    return payment
}

// 7. Get Payment by Transaction ID
export async function getPaymentByTransactionIdService({ restaurantId, transactionId }) {
    if (!transactionId?.trim()) throw ApiError.badRequest("Transaction ID is required for lookup")
    const payment = await findPaymentByTransactionId(transactionId.trim())
    if (!payment) throw ApiError.notFound("Payment record not found")
    const paymentRestaurantId = payment.restaurant?._id?.toString() ?? payment.restaurant?.toString()
    if (paymentRestaurantId !== restaurantId) throw ApiError.notFound("Payment record not found")
    return payment
}

// Get Payment Refund
export async function refundPaymentService({ restaurantId, paymentId, refundReason = null }) {
    const preCheckPayment = await findPaymentById(paymentId)
    if (!preCheckPayment) throw ApiError.notFound("Payment record not found")

    const paymentRestaurantId = preCheckPayment .restaurant?._id?.toString() ?? preCheckPayment .restaurant?.toString()
    if (paymentRestaurantId !== restaurantId) throw ApiError.notFound("Payment record not found")

    if (preCheckPayment.status === "REFUNDED") throw ApiError.conflict("Payment has already been refunded")
    if (preCheckPayment.status !== "COMPLETED") {
        throw ApiError.conflict(
            `Payment cannot be refunded from current status: ${preCheckPayment.status}`
        )
    }

    const session = await mongoose.startSession()
    try {
        let refundedPayment

        await session.withTransaction(async () => {
            const payment =  await findPaymentById(paymentId, session)
            if (!payment) throw ApiError.notFound("Payment record was deleted by another process")
            if (payment.status !== "COMPLETED") throw ApiError.conflict("Payment status changed during processing window")
            
            const targetInvoiceId = payment.invoice?._id?.toString() ?? payment.invoice?.toString()
            const targetOrderId = payment.order?._id?.toString() ?? payment.order?.toString()

            if (!targetInvoiceId) throw ApiError.internal("Payment is missing its invoice reference")
            
            const invoice = await findInvoiceById(targetInvoiceId, session)

            if (!invoice) throw ApiError.notFound("Invoice not found")
            if (invoice.status !== "PAID") {
                throw ApiError.conflict(
                    `Invoice cannot be refunded from current status: ${invoice.status}`
                )
            }

            // Step 1: Update the Payment Ledger item status to REFUNDED
            refundedPayment = await updatePaymentById(
                paymentId,
                {
            
                    status: "REFUNDED",
                    refundedAt: new Date(),
                    refundReason
                }, 
                session
            )
            // Step 2: Cascade the financial reversal to the Invoice document
            if (targetInvoiceId) {
                await updateInvoiceById(
                    targetInvoiceId,
                    { status: "REFUNDED" },
                    session
                )
            }
            // Step 3: Cancel Order
            if (targetOrderId) {
                await updateOrderById(
                    targetOrderId,
                    {
                        paymentStatus: "REFUNDED",
                        status: "CANCELLED"
                    },
                    session
                )
            }
        })

        return refundedPayment

    } catch (error) {
        if (error instanceof ApiError) throw error
        throw ApiError.internal(
            "Database system failure during transaction reversal execution",
            error
        )
    } finally {
        await session.endSession()
    }
}
