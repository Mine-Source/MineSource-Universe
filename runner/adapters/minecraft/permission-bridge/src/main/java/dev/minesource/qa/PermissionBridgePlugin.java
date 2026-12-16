package dev.minesource.qa;

import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;
import org.bukkit.Bukkit;
import org.bukkit.World;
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
        if (args.length < 2) {
            sender.sendMessage("MSQA|ERROR|USAGE");
            return true;
        }

        String operation = args[0].toLowerCase(java.util.Locale.ROOT);
        Player player = Bukkit.getPlayerExact(args[1]);
        if (player == null) {
            sender.sendMessage("MSQA|ERROR|PLAYER_OFFLINE|" + args[1]);
            return true;
        }

        switch (operation) {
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