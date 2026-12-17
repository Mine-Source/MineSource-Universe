package dev.minesource.qa;

import java.nio.file.Files;
import java.nio.file.Path;
import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.SQLException;
import java.sql.Statement;

/** Standalone CI smoke test; compiled outside the plugin artifact. */
public final class SqliteLockSmokeTest {
    private static void createDatabase(Path database) throws Exception {
        Files.createDirectories(database.getParent());
        try (Connection connection = DriverManager.getConnection("jdbc:sqlite:" + database);
             Statement statement = connection.createStatement()) {
            statement.execute("CREATE TABLE sample (id INTEGER PRIMARY KEY, value TEXT NOT NULL)");
        }
    }

    private static boolean rejects(RunnableWithException operation) throws Exception {
        try {
            operation.run();
            return false;
        } catch (IllegalArgumentException | IllegalStateException expected) {
            return true;
        }
    }

    @FunctionalInterface
    private interface RunnableWithException {
        void run() throws Exception;
    }

    public static void main(String[] args) throws Exception {
        Path root = Files.createTempDirectory("minesource-sqlite-lock-smoke-");
        Path database = root.resolve("plugins/SmokePlugin/data.db");
        try {
            Class.forName("org.sqlite.JDBC");
            createDatabase(database);

            SqliteLockManager locks = new SqliteLockManager(root);
            locks.acquire("ci-lock", "plugins/SmokePlugin/data.db");
            if (locks.activeCount() != 1) throw new AssertionError("SQLite lock was not registered.");
            if (!rejects(() -> locks.acquire("ci-lock", "plugins/SmokePlugin/data.db")))
                throw new AssertionError("Duplicate lock ID was accepted.");
            if (!rejects(() -> locks.acquire("../escape", "plugins/SmokePlugin/data.db")))
                throw new AssertionError("Invalid lock ID was accepted.");

            boolean writeBlocked = false;
            try (Connection writer = DriverManager.getConnection("jdbc:sqlite:" + database);
                 Statement statement = writer.createStatement()) {
                statement.execute("PRAGMA busy_timeout=0");
                statement.executeUpdate("INSERT INTO sample(value) VALUES ('blocked')");
            } catch (SQLException expected) {
                writeBlocked = expected.getMessage() != null &&
                    expected.getMessage().toLowerCase(java.util.Locale.ROOT).contains("locked");
            }
            if (!writeBlocked) throw new AssertionError("Competing SQLite write was not blocked.");
            if (!locks.release("ci-lock")) throw new AssertionError("SQLite lock could not be released.");
            if (locks.release("missing")) throw new AssertionError("Unknown SQLite lock was reported as released.");

            try (Connection writer = DriverManager.getConnection("jdbc:sqlite:" + database);
                 Statement statement = writer.createStatement()) {
                statement.executeUpdate("INSERT INTO sample(value) VALUES ('recovered')");
            }
            if (!rejects(() -> locks.acquire("escape", "plugins/../outside.db")))
                throw new AssertionError("Path traversal was not rejected.");
            if (!rejects(() -> locks.acquire("absolute", database.toAbsolutePath().toString())))
                throw new AssertionError("Absolute database path was accepted.");
            String windowsPath = "plugins" + (char) 92 + "SmokePlugin" + (char) 92 + "data.db";
            if (!rejects(() -> locks.acquire("windows-path", windowsPath)))
                throw new AssertionError("Windows path separators were accepted.");
            if (!rejects(() -> locks.acquire("missing", "plugins/SmokePlugin/missing.db")))
                throw new AssertionError("Missing database path was accepted.");

            for (int i = 0; i < 8; i++) {
                Path extra = root.resolve("plugins/Capacity" + i + "/data.db");
                createDatabase(extra);
                locks.acquire("capacity-" + i, "plugins/Capacity" + i + "/data.db");
            }
            if (locks.activeCount() != 8) throw new AssertionError("Expected exactly eight active locks.");
            createDatabase(root.resolve("plugins/Overflow/data.db"));
            if (!rejects(() -> locks.acquire("overflow", "plugins/Overflow/data.db")))
                throw new AssertionError("SQLite lock capacity limit was not enforced.");

            locks.close();
            if (locks.activeCount() != 0) throw new AssertionError("Close did not clear successfully released locks.");
            try (Connection writer = DriverManager.getConnection("jdbc:sqlite:" + database);
                 Statement statement = writer.createStatement()) {
                statement.executeUpdate("INSERT INTO sample(value) VALUES ('close-recovered')");
            }
            System.out.println("MSQA_SQLITE_LOCK_SMOKE_PASS");
        } finally {
            try (var files = Files.walk(root)) {
                files.sorted(java.util.Comparator.reverseOrder()).forEach(path -> {
                    try { Files.deleteIfExists(path); } catch (Exception ignored) { }
                });
            }
        }
    }
}
