<?php

const LOGIN_WINDOW_MINUTES = 15;
const LOGIN_MAX_PER_IDENTIFIER = 5;
const LOGIN_MAX_PER_IP = 30;

function client_ip(): string
{
    return substr((string) ($_SERVER['REMOTE_ADDR'] ?? 'unknown'), 0, 45);
}

function login_is_blocked(PDO $pdo, string $identifier): bool
{
    $window = LOGIN_WINDOW_MINUTES;

    $byIdentifier = $pdo->prepare(
        "SELECT COUNT(*) FROM login_attempts
         WHERE identifier = :identifier
           AND attempted_at > (NOW() - INTERVAL {$window} MINUTE)"
    );
    $byIdentifier->execute(['identifier' => $identifier]);

    if ((int) $byIdentifier->fetchColumn() >= LOGIN_MAX_PER_IDENTIFIER) {
        return true;
    }

    $byIp = $pdo->prepare(
        "SELECT COUNT(*) FROM login_attempts
         WHERE ip = :ip
           AND attempted_at > (NOW() - INTERVAL {$window} MINUTE)"
    );
    $byIp->execute(['ip' => client_ip()]);

    return (int) $byIp->fetchColumn() >= LOGIN_MAX_PER_IP;
}

function record_failed_login(PDO $pdo, string $identifier): void
{
    $stmt = $pdo->prepare(
        'INSERT INTO login_attempts (ip, identifier) VALUES (:ip, :identifier)'
    );
    $stmt->execute(['ip' => client_ip(), 'identifier' => $identifier]);

    $pdo->exec(
        'DELETE FROM login_attempts WHERE attempted_at < (NOW() - INTERVAL 1 DAY)'
    );
}

function clear_failed_logins(PDO $pdo, string $identifier): void
{
    $stmt = $pdo->prepare('DELETE FROM login_attempts WHERE identifier = :identifier');
    $stmt->execute(['identifier' => $identifier]);
}