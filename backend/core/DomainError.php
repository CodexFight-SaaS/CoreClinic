<?php
declare(strict_types=1);

namespace Core;

use Exception;

/**
 * Error de negocio cuyo mensaje es seguro mostrar al cliente.
 * No hereda de RuntimeException para no confundirse con PDOException.
 */
final class DomainError extends Exception
{
}
