using Dapper;

namespace server.Utilities
{
    public class Converter
    {
        public static DynamicParameters DtoToParam<T>(T model)
        {
            var parameters = new DynamicParameters();

            foreach (var property in typeof(T).GetProperties())
            {
                parameters.Add($"@{property.Name}", property.GetValue(model));
            }

            return parameters;
        }
    }
}