<?php
class ResponseAdapter {
    /**
     * Converts snake_case keys to camelCase recursively.
     * Also handles specific complex mappings like nested 'document' objects.
     */
    public static function adapt($data) {
        if (is_array($data)) {
            // Handle lists
            if (array_is_list($data)) {
                return array_map([self::class, 'adapt'], $data);
            }
            
            // Handle objects
            $newArray = [];
            foreach ($data as $key => $value) {
                // 1. Recursive adaptation
                $adaptedValue = is_array($value) || is_object($value) ? self::adapt($value) : $value;
                
                // 2. Special Case: Document URL -> Document Object
                // If we encounter 'doc_url' or 'logo' or 'attachment_json', we might need special handling
                // We handle these generally, but specific Service logic often prepares them. 
                // Here we focus on Key Transformation.

                $camelKey = self::toCamelCase($key);
                $newArray[$camelKey] = $adaptedValue;
            }
            return $newArray;
        }
        return $data;
    }

    private static function toCamelCase($string) {
        return lcfirst(str_replace('_', '', ucwords($string, '_')));
    }
}

// Polyfill for array_is_list if PHP < 8.1
if (!function_exists('array_is_list')) {
    function array_is_list(array $a) {
        return $a === [] || (array_keys($a) === range(0, count($a) - 1));
    }
}
?>
