package com.finance;

import com.sun.net.httpserver.HttpServer;
import com.sun.net.httpserver.HttpExchange;
import java.io.*;
import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;
import java.util.*;
import java.util.concurrent.CopyOnWriteArrayList;
import java.util.concurrent.atomic.AtomicLong;
import org.json.simple.JSONArray;
import org.json.simple.JSONObject;
import org.json.simple.parser.JSONParser;

public class FinanceApp {

    // ─── In-memory data store ───────────────────────────────────────────────
    static final List<Map<String, Object>> transactions = new CopyOnWriteArrayList<>();
    static final List<Map<String, Object>> budgets      = new CopyOnWriteArrayList<>();
    static final AtomicLong txIdGen     = new AtomicLong(1);
    static final AtomicLong budgetIdGen = new AtomicLong(1);

    private static void addTransaction(String type, String description, double amount, String date, String category) {
        Map<String, Object> tx = new LinkedHashMap<>();
        tx.put("id",          txIdGen.getAndIncrement());
        tx.put("type",        type);
        tx.put("description", description);
        tx.put("amount",      amount);
        tx.put("date",        date);
        tx.put("category",    category);
        transactions.add(tx);
    }

    private static void addBudget(String category, double limit) {
        Map<String, Object> b = new LinkedHashMap<>();
        b.put("id",       budgetIdGen.getAndIncrement());
        b.put("category", category);
        b.put("limit",    limit);
        budgets.add(b);
    }

    // ─── Entry point ────────────────────────────────────────────────────────
    public static void main(String[] args) throws IOException {
        int port = 8080;
        HttpServer server = HttpServer.create(new InetSocketAddress(port), 0);

        server.createContext("/api/transactions", FinanceApp::handleTransactions);
        server.createContext("/api/budgets",      FinanceApp::handleBudgets);
        server.createContext("/api/summary",      FinanceApp::handleSummary);

        server.start();
        System.out.println("  Personal Finance Tracker backend running on http://localhost:" + port);
        System.out.println("    Endpoints:");
        System.out.println("      GET/POST   /api/transactions");
        System.out.println("      DELETE     /api/transactions/{id}");
        System.out.println("      GET/POST   /api/budgets");
        System.out.println("      GET        /api/summary");
    }

    // ─── CORS helper ────────────────────────────────────────────────────────
    private static void addCors(HttpExchange ex) {
        ex.getResponseHeaders().add("Access-Control-Allow-Origin",  "*");
        ex.getResponseHeaders().add("Access-Control-Allow-Methods", "GET, POST, DELETE, OPTIONS");
        ex.getResponseHeaders().add("Access-Control-Allow-Headers", "Content-Type");
        ex.getResponseHeaders().add("Content-Type", "application/json");
    }

    private static String readBody(HttpExchange ex) throws IOException {
        return new String(ex.getRequestBody().readAllBytes(), StandardCharsets.UTF_8);
    }

    private static void send(HttpExchange ex, int code, String body) throws IOException {
        byte[] bytes = body.getBytes(StandardCharsets.UTF_8);
        ex.sendResponseHeaders(code, bytes.length);
        ex.getResponseBody().write(bytes);
        ex.getResponseBody().close();
    }

    @SuppressWarnings("unchecked")
    private static String toJson(Map<String, Object> map) {
        JSONObject obj = new JSONObject();
        obj.putAll(map);
        return obj.toJSONString();
    }

    @SuppressWarnings("unchecked")
    private static String toJsonArray(List<Map<String, Object>> list) {
        JSONArray arr = new JSONArray();
        for (Map<String, Object> m : list) {
            JSONObject obj = new JSONObject();
            obj.putAll(m);
            arr.add(obj);
        }
        return arr.toJSONString();
    }

    // ─── /api/transactions ──────────────────────────────────────────────────
    @SuppressWarnings("unchecked")
    private static void handleTransactions(HttpExchange ex) throws IOException {
        addCors(ex);
        String method = ex.getRequestMethod();

        if ("OPTIONS".equals(method)) { send(ex, 204, ""); return; }

        String path = ex.getRequestURI().getPath(); // e.g. /api/transactions/3

        if ("GET".equals(method)) {
            send(ex, 200, toJsonArray(transactions));

        } else if ("POST".equals(method)) {
            String body = readBody(ex);
            JSONParser parser = new JSONParser();
            try {
                JSONObject json = (JSONObject) parser.parse(body);
                Map<String, Object> tx = new LinkedHashMap<>();
                tx.put("id",          txIdGen.getAndIncrement());
                tx.put("type",        json.getOrDefault("type",        "expense"));
                tx.put("description", json.getOrDefault("description", ""));
                tx.put("amount",      Double.parseDouble(json.getOrDefault("amount", "0").toString()));
                tx.put("date",        json.getOrDefault("date",        ""));
                tx.put("category",    json.getOrDefault("category",    "other"));
                transactions.add(tx);
                send(ex, 201, toJson(tx));
            } catch (Exception e) {
                send(ex, 400, "{\"error\":\"Invalid JSON\"}");
            }

        } else if ("DELETE".equals(method)) {
            String[] parts = path.split("/");
            if (parts.length < 4) { send(ex, 400, "{\"error\":\"Missing id\"}"); return; }
            long id = Long.parseLong(parts[3]);
            boolean removed = transactions.removeIf(t -> ((Long) t.get("id")) == id);
            send(ex, removed ? 200 : 404, removed ? "{\"deleted\":true}" : "{\"error\":\"Not found\"}");

        } else {
            send(ex, 405, "{\"error\":\"Method not allowed\"}");
        }
    }

    // ─── /api/budgets ────────────────────────────────────────────────────────
    @SuppressWarnings("unchecked")
    private static void handleBudgets(HttpExchange ex) throws IOException {
        addCors(ex);
        String method = ex.getRequestMethod();
        if ("OPTIONS".equals(method)) { send(ex, 204, ""); return; }

        if ("GET".equals(method)) {
            send(ex, 200, toJsonArray(budgets));

        } else if ("POST".equals(method)) {
            String body = readBody(ex);
            JSONParser parser = new JSONParser();
            try {
                JSONObject json = (JSONObject) parser.parse(body);
                String cat = json.getOrDefault("category", "other").toString();
                double limit = Double.parseDouble(json.getOrDefault("limit", "0").toString());
                // Update if exists, else add
                Optional<Map<String, Object>> existing = budgets.stream()
                        .filter(b -> b.get("category").equals(cat)).findFirst();
                if (existing.isPresent()) {
                    existing.get().put("limit", limit);
                    send(ex, 200, toJson(existing.get()));
                } else {
                    Map<String, Object> b = new LinkedHashMap<>();
                    b.put("id",       budgetIdGen.getAndIncrement());
                    b.put("category", cat);
                    b.put("limit",    limit);
                    budgets.add(b);
                    send(ex, 201, toJson(b));
                }
            } catch (Exception e) {
                send(ex, 400, "{\"error\":\"Invalid JSON\"}");
            }
        } else {
            send(ex, 405, "{\"error\":\"Method not allowed\"}");
        }
    }

    // ─── /api/summary ────────────────────────────────────────────────────────
    @SuppressWarnings("unchecked")
    private static void handleSummary(HttpExchange ex) throws IOException {
        addCors(ex);
        if ("OPTIONS".equals(ex.getRequestMethod())) { send(ex, 204, ""); return; }

        double totalIncome  = 0, totalExpense = 0;
        Map<String, Double> byCategory = new LinkedHashMap<>();

        for (Map<String, Object> tx : transactions) {
            double amount = (double) tx.get("amount");
            String type   = (String) tx.get("type");
            String cat    = (String) tx.get("category");

            if ("income".equals(type))  totalIncome  += amount;
            else                        totalExpense += amount;

            if (!"income".equals(type)) {
                byCategory.merge(cat, amount, Double::sum);
            }
        }

        JSONObject summary = new JSONObject();
        summary.put("totalIncome",   totalIncome);
        summary.put("totalExpense",  totalExpense);
        summary.put("balance",       totalIncome - totalExpense);
        summary.put("savingsRate",   totalIncome > 0 ? Math.round(((totalIncome - totalExpense) / totalIncome) * 10000.0) / 100.0 : 0);

        JSONObject cats = new JSONObject();
        cats.putAll(byCategory);
        summary.put("byCategory", cats);

        send(ex, 200, summary.toJSONString());
    }
}
