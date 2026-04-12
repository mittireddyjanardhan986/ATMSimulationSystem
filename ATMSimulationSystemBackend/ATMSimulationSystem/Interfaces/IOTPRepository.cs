namespace ATMSimulationSystem.Interfaces
{
    public interface IOTPRepository<T> where T : class
    {
        Task<IEnumerable<T>> GetAll();
        Task GenerateOTP(T entity);
        Task<bool> ValidateOTP(T entity);
    }
}
