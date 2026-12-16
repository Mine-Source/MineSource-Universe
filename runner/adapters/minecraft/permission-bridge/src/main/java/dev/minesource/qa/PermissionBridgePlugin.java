package dev.minesource.qa;

import java.util.Map;
import java.lang.management.ManagementFactory;
import java.lang.management.MemoryUsage;
import java.util.UUID;
import java.util.Properties;
import java.io.InputStream;
import java.util.concurrent.ConcurrentHashMap;
import org.bukkit.Bukkit;
import org.bukkit.World;
import org.bukkit.WorldCreator;
import org.bukkit.WorldType;
import org.bukkit.command.Command;
import org.bukkit.command.CommandSender;
import org.bukkit.entity.Player;
import org.bukkit.permissions.PermissionAttachment;
import org.bukkit.plugin.java.JavaPlugin;

/**
 * Temporary test-only bridge. It is installed only in the ephemeral QA server.
 * It exposes no network listener and accepts commands only from the server console.
 */
public final class PermissionBridgePlugin extends JavaPlugin {
    private final Map<UUID, PermissionAttachment> attachments = new ConcurrentHashMap<>();

    @Override
    public void onDisable() {
        for (Map.Entry<UUID, PermissionAttachment> entry : attachments.entrySet()) {
            Player player = Bukkit.getPlayer(entry.getKey());
            if (player != null) {
                try {
                    player.removeAttachment(entry.getValue());
                } catch (IllegalArgumentException ignored) {
                    // The server may already have detached it during shutdown.
                }
            }
        }
        attachments.clear();
    }

    @Override
    public boolean onCommand(CommandSender sender, Command command, String label, String[] args) {
        if (!sender.equals(Bukkit.getConsoleSender())) {
            sender.sendMessage("MSQA|ERROR|CONSOLE_ONLY");
            return true;
        }
        if (args.length < 1) {
            sender.sendMessage("MSQA|ERROR|USAGE");
            return true;
        }

        String operation = args[0].toLowerCase(java.util.Locale.ROOT);
        boolean serverOperation = operation.equals("createworld") || operation.equals("metrics") || operation.equals("info");
        if (!serverOperation && args.length < 2) {
            sender.sendMessage("MSQA|ERROR|USAGE");
            return true;
        }
        Player player = serverOperation ? null : Bukkit.getPlayerExact(args[1]);
        if (player == null && !serverOperation) {
            sender.sendMessage("MSQA|ERROR|PLAYER_OFFLINE|" + args[1]);
            return true;
        }

        switch (operation) {
            case "info" -> {
                Properties properties = new Properties();
                try (InputStream input = getResource("bridge.properties")) {
                    if (input == null) {
                        sender.sendMessage("MSQA|ERROR|BRIDGE_METADATA_MISSING");
                        return true;
                    }
                    properties.load(input);
                } catch (Exception exception) {
                    sender.sendMessage("MSQA|ERROR|BRIDGE_METADATA_INVALID");
                    return true;
                }
                sender.sendMessage("MSQA|INFO|" + getDescription().getName() + "|" +
                    getDescription().getVersion() + "|" + properties.getProperty("paperApiVersion", "unknown"));
                return true;
            }
            case "metrics" -> {
                if (args.length != 2 || !args[1].matches("[A-Za-z0-9_-]{1,64}")) {
                    sender.sendMessage("MSQA|ERROR|INVALID_PLUGIN_NAME");
                    return true;
                }
                var target = Bukkit.getPluginManager().getPlugin(args[1]);
                if (target == null) {
                    sender.sendMessage("MSQA|ERROR|PLUGIN_NOT_FOUND|" + args[1]);
                    return true;
                }
                Runtime runtime = Runtime.getRuntime();
                MemoryUsage heap = ManagementFactory.getMemoryMXBean().getHeapMemoryUsage();
                int pluginTasks = (int) Bukkit.getScheduler().getPendingTasks().stream()
                    .filter(task -> task.getOwner().equals(target)).count();
                int entityCount = Bukkit.getWorlds().stream()
                    .mapToInt(world -> world.getEntities().size()).sum();
                int loadedChunks = Bukkit.getWorlds().stream()
                    .mapToInt(world -> world.getLoadedChunks().length).sum();
                int players = Bukkit.getOnlinePlayers().size();
                int threads = ManagementFactory.getThreadMXBean().getThreadCount();
                sender.sendMessage("MSQA|METRICS|" + target.getName() +
                    "|heapUsedBytes|" + Math.max(0, heap.getUsed()) +
                    "|heapCommittedBytes|" + Math.max(0, heap.getCommitted()) +
                    "|heapMaxBytes|" + Math.max(0, heap.getMax()) +
                    "|threadCount|" + threads +
                    "|pluginPendingTasks|" + pluginTasks +
                    "|totalPendingTasks|" + Bukkit.getScheduler().getPendingTasks().size() +
                    "|entityCount|" + entityCount +
                    "|loadedChunks|" + loadedChunks +
                    "|onlinePlayers|" + players);
                return true;
            }
            case "createworld" -> {
                if (args.length != 2 || !args[1].matches("[A-Za-z0-9_-]{1,32}")) {
                    sender.sendMessage("MSQA|ERROR|INVALID_WORLD_NAME");
                    return true;
                }
                World existing = Bukkit.getWorld(args[1]);
                World world = existing != null ? existing : Bukkit.createWorld(
                    new WorldCreator(args[1]).environment(World.Environment.NORMAL)
                        .type(WorldType.FLAT).generateStructures(false).seed(0x4d534151L));
                if (world == null) {
                    sender.sendMessage("MSQA|ERROR|WORLD_CREATE_FAILED|" + args[1]);
                    return true;
                }
                sender.sendMessage("MSQA|WORLD_CREATED|" + world.getName());
                return true;
            }
            case "teleportworld" -> {
                if (args.length != 3 || !args[2].matches("[A-Za-z0-9_-]{1,32}")) {
                    sender.sendMessage("MSQA|ERROR|INVALID_WORLD_ARGUMENTS");
                    return true;
                }
                World world = Bukkit.getWorld(args[2]);
                if (world == null) {
                    sender.sendMessage("MSQA|ERROR|WORLD_NOT_FOUND|" + args[2]);
                    return true;
                }
                boolean success = player.teleport(world.getSpawnLocation());
                sender.sendMessage("MSQA|TELEPORTED|" + player.getName() + "|" +
                    world.getName() + "|" + success);
                return true;
            }
            case "perm" -> {
                if (args.length != 4 || !args[2].matches("[A-Za-z0-9._:-]{1,128}") ||
                    !(args[3].equalsIgnoreCase("true") || args[3].equalsIgnoreCase("false"))) {
                    sender.sendMessage("MSQA|ERROR|INVALID_PERMISSION_ARGUMENTS");
                    return true;
                }
                PermissionAttachment attachment = attachments.computeIfAbsent(
                    player.getUniqueId(), ignored -> player.addAttachment(this));
                boolean granted = Boolean.parseBoolean(args[3]);
                attachment.setPermission(args[2], granted);
                sender.sendMessage("MSQA|PERM|" + player.getName() + "|" + args[2] + "|" +
                    player.hasPermission(args[2]));
                return true;
            }
            case "check" -> {
                if (args.length != 3 || !args[2].matches("[A-Za-z0-9._:-]{1,128}")) {
                    sender.sendMessage("MSQA|ERROR|INVALID_PERMISSION_NODE");
                    return true;
                }
                sender.sendMessage("MSQA|CHECK|" + player.getName() + "|" + args[2] + "|" +
                    player.hasPermission(args[2]));
                return true;
            }
            case "world" -> {
                World world = player.getWorld();
                sender.sendMessage("MSQA|WORLD|" + player.getName() + "|" + world.getName());
                return true;
            }
            default -> {
                sender.sendMessage("MSQA|ERROR|UNKNOWN_OPERATION");
                return true;
            }
        }
    }
}