package dev.minesource.qa;

import java.nio.file.Files;
import java.nio.file.Path;
import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.SQLException;
import java.sql.Statement;

/** Standalone CI smoke test; compiled outside the plugin artifact. */
public final class SqliteLockSmokeTest {
    public static void main(String[] args) throws Exception {
        Path root = Files.createTempDirectory("minesource-sqlite-lock-smoke-");
        Path pluginDirectory = Files.createDirectories(root.resolve("plugins").resolve("SmokePlugin"));
        Path database = pluginDirectory.resolve("data.db");
        try {
            Class.forName("org.sqlite.JDBC");
            try (Connection setup = DriverManager.getConnection("jdbc:sqlite:" + database);
                 Statement statement = setup.createStatement()) {
                statement.execute("CREATE TABLE sample (id INTEGER PRIMARY KEY, value TEXT NOT NULL)");
            }

            try (SqliteLockManager locks = new SqliteLockManager(root)) {
                locks.acquire("ci-lock", "plugins/SmokePlugin/data.db");
                if (locks.activeCount() != 1) throw new AssertionError("SQLite lock was not registered.");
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
                try (Connection writer = DriverManager.getConnection("jdbc:sqlite:" + database);
                     Statement statement = writer.createStatement()) {
                    statement.executeUpdate("INSERT INTO sample(value) VALUES ('recovered')");
                }
                boolean traversalRejected = false;
                try {
                    locks.acquire("escape", "plugins/../outside.db");
                } catch (IllegalArgumentException expected) {
                    traversalRejected = true;
                }
                if (!traversalRejected) throw new AssertionError("Path traversal was not rejected.");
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
